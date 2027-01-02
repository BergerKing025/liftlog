import { useEffect, useState } from "react";
import { AuthClient } from "@supabase/auth-js";
import { PostgrestClient } from "@supabase/postgrest-js";
import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { NATIVE_REDIRECT, SUPABASE_KEY, SUPABASE_URL } from "../config.js";
import { isNativeApp } from "../logic/nativeHealth.js";
import { nowISO } from "../lib/format.js";
import { syncableState } from "./sync.js";

// Accounts and sync through Supabase. Each account has one row per document
// in liftlog_docs: "users", "data-<profile>" and "health-<profile>". Every
// row has a version; a write only lands if the version still matches, so
// two devices saving at once retry instead of overwriting each other.

const conf = () =>
  (typeof window !== "undefined" && window.LIFTLOG_SUPABASE) || {
    url: SUPABASE_URL,
    key: SUPABASE_KEY,
  };

export const cloudReady = () => !!(conf().url && conf().key);

export class CloudError extends Error {
  constructor(msg, status) {
    super(msg);
    this.status = status;
  }
}

// Only the sign-in and database parts of Supabase, to keep the app small.
let client = null;
export function sb() {
  if (!client && cloudReady()) {
    let { url, key } = conf();
    let auth = new AuthClient({
      url: url + "/auth/v1",
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      storageKey: "liftlog-auth",
      flowType: "pkce",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: !isNativeApp(),
    });
    let db = new PostgrestClient(url + "/rest/v1", {
      headers: { apikey: key },
      fetch: async (input, init = {}) => {
        let { data } = await auth.getSession();
        let h = new Headers(init.headers);
        h.set(
          "Authorization",
          `Bearer ${(data && data.session && data.session.access_token) || key}`,
        );
        return fetch(input, { ...init, headers: h });
      },
    });
    client = {
      auth,
      from: (t) => db.from(t),
      rpc: (f, args) => db.rpc(f, args),
    };
    if (isNativeApp()) listenForNativeRedirect();
  }
  return client;
}

const asError = (e) => {
  if (e instanceof CloudError) return e;
  let status = e && (e.status || (e.code === "PGRST301" ? 401 : 0));
  if (status === 401 || (e && /JWT|token/i.test(e.message || "")))
    return new CloudError("You're signed out. Sign in again to sync.", 401);
  return new CloudError(
    (e && e.message) || "Couldn't reach the LiftLog server.",
    status || 0,
  );
};

// ---- Documents --------------------------------------------------------

export async function readDoc(key) {
  let { data, error } = await sb()
    .from("liftlog_docs")
    .select("doc,version")
    .eq("key", key)
    .maybeSingle();
  if (error) throw asError(error);
  return data;
}

// Save `doc`. `version` is what was read (0 or empty for a new row).
// Throws CloudError 409 when another device saved first.
export async function writeDoc(key, doc, version) {
  if (version) {
    let { data, error } = await sb()
      .from("liftlog_docs")
      .update({ doc, version: version + 1, updated_at: nowISO() })
      .eq("key", key)
      .eq("version", version)
      .select("version");
    if (error) throw asError(error);
    if (!data || !data.length)
      throw new CloudError("Changed on another device.", 409);
    return version + 1;
  }
  let { error } = await sb().from("liftlog_docs").insert({ key, doc });
  if (error) {
    if (error.code === "23505")
      throw new CloudError("Changed on another device.", 409);
    throw asError(error);
  }
  return 1;
}

export async function deleteDoc(key) {
  let { error } = await sb().from("liftlog_docs").delete().eq("key", key);
  if (error) throw asError(error);
}

export const dataKey = (uid) => "data-" + uid;
export const healthKey = (uid) => "health-" + uid;

// Same shapes the GitHub sync used: { sha, users } and { sha, state }.
export async function cloudReadUsers() {
  let r = await readDoc("users");
  if (!r) return null;
  if (!r.doc || !Array.isArray(r.doc.users))
    throw new CloudError("The saved profile list isn't a LiftLog file.", 0);
  return { sha: r.version, users: r.doc.users };
}

export const cloudWriteUsers = (users, sha) =>
  writeDoc("users", { app: "LiftLog", kind: "users", v: 1, users }, sha);

export async function cloudReadState(uid) {
  let r = await readDoc(dataKey(uid));
  if (!r) return null;
  let o = r.doc && (r.doc.state || r.doc);
  if (!o || !Array.isArray(o.log))
    throw new CloudError("The saved data isn't a LiftLog file.", 0);
  return { sha: r.version, state: o };
}

export const cloudWriteState = (uid, s, sha) =>
  writeDoc(
    dataKey(uid),
    {
      app: "LiftLog",
      v: 2,
      state: {
        ...syncableState(s),
        updatedAt: s.updatedAt || nowISO(),
        settings: s.settings,
      },
    },
    sha,
  );

export const cloudDeleteProfile = async (uid) => {
  await deleteDoc(dataKey(uid));
  await deleteDoc(healthKey(uid));
};

// ---- Accounts ---------------------------------------------------------

const EVENT = "liftlog-account";
// undefined while the saved session is still loading, then null or the account.
let current;
let started = false;

function start() {
  if (started) return;
  started = true;
  if (!cloudReady()) {
    current = null;
    return;
  }
  let c = sb();
  c.auth
    .getSession()
    .then(({ data }) => set(data && data.session, true))
    .catch(() => set(null, true));
  // Never leave the app on a blank screen: if the sign-in check hasn't
  // answered after a few seconds (no network, a stuck request), go on with
  // the session saved on this device, or signed out if there isn't one.
  setTimeout(() => {
    if (current !== undefined) return;
    let saved = null;
    try {
      let raw = JSON.parse(localStorage.getItem("liftlog-auth") || "null");
      saved = (raw && (raw.user ? raw : raw.currentSession)) || null;
    } catch {}
    set(saved, true);
  }, 5000);
  c.auth.onAuthStateChange((e, session) => {
    // Opened from a "reset your password" email: ask for a new one.
    if (e === "PASSWORD_RECOVERY") setRecovery(true);
    set(session);
  });
}

function set(session, force) {
  let u = session && session.user;
  let next = u
    ? {
        id: u.id,
        email: u.email || "",
        via: (u.app_metadata && u.app_metadata.provider) || "email",
        since: u.created_at || "",
      }
    : null;
  if (!force && current !== undefined) {
    if ((current && current.id) === (next && next.id)) {
      if (!current || current.email === next.email) return;
    }
  }
  current = next;
  try {
    window.dispatchEvent(new CustomEvent(EVENT));
  } catch {}
}

export const currentAccount = () => (start(), current);

// The signed-in account ({ id, email, via }) or null.
export function useAccount() {
  let [a, setA] = useState(currentAccount);
  useEffect(() => {
    start();
    let on = () => setA(current);
    on();
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return a;
}

// ---- Password reset ---------------------------------------------------

const REC_EVENT = "liftlog-recovery";
let recovering = false;
function setRecovery(on) {
  recovering = on;
  try {
    window.dispatchEvent(new CustomEvent(REC_EVENT));
  } catch {}
}
export const endRecovery = () => setRecovery(false);
export function useRecovery() {
  let [r, setR] = useState(recovering);
  useEffect(() => {
    let on = () => setR(recovering);
    on();
    window.addEventListener(REC_EVENT, on);
    return () => window.removeEventListener(REC_EVENT, on);
  }, []);
  return r;
}

const back = () =>
  isNativeApp() ? NATIVE_REDIRECT : location.origin + location.pathname;

const friendly = (e, fallback) => {
  let m = (e && e.message) || "";
  if (/invalid login credentials/i.test(m))
    return "That email and password don't match.";
  if (/email not confirmed/i.test(m))
    return "Confirm your email first: open the email we sent and tap the link.";
  if (/already registered|already exists/i.test(m))
    return "There's already an account with that email. Sign in instead.";
  if (/password should|weak password|at least/i.test(m))
    return "Use a longer password: at least 8 characters.";
  if (/same.*password|different from the old/i.test(m))
    return "Pick a password you haven't used before.";
  if (/rate limit|too many/i.test(m))
    return "Too many sign-in emails were sent recently. Try again in an hour, or use the link in the last email you got on this device.";
  if (/expired|invalid/i.test(m))
    return "That code didn't work. Check it, or send a new one.";
  if (/fetch|network/i.test(m))
    return "Couldn't reach the server. Check your connection.";
  return m || fallback;
};

export async function signInPassword(email, password) {
  let { data, error } = await sb().auth.signInWithPassword({ email, password });
  if (error) return { ok: false, msg: friendly(error, "Couldn't sign in.") };
  set(data && data.session);
  return { ok: true };
}

// New account with a password. If the project asks people to confirm their
// email, there's no session until they tap the link: `confirm` is true.
export async function signUpPassword(email, password) {
  let { data, error } = await sb().auth.signUp({
    email,
    password,
    options: { emailRedirectTo: back() },
  });
  if (error)
    return { ok: false, msg: friendly(error, "Couldn't create the account.") };
  // An existing, confirmed email comes back with no identities.
  if (data && data.user && data.user.identities && !data.user.identities.length)
    return {
      ok: false,
      msg: "There's already an account with that email. Sign in instead.",
    };
  if (data && data.session) {
    set(data.session);
    return { ok: true };
  }
  return { ok: true, confirm: true };
}

export async function sendReset(email) {
  let { error } = await sb().auth.resetPasswordForEmail(email, {
    redirectTo: back(),
  });
  if (error)
    return { ok: false, msg: friendly(error, "Couldn't send the email.") };
  return { ok: true };
}

export async function setPassword(password) {
  let { error } = await sb().auth.updateUser({ password });
  if (error)
    return { ok: false, msg: friendly(error, "Couldn't save the password.") };
  return { ok: true };
}

export async function sendCode(email) {
  let { error } = await sb().auth.signInWithOtp({
    email,
    // The email has a link, a code, or both, depending on the template.
    // The link opens the app (iPhone) or this page (web), signed in.
    options: {
      shouldCreateUser: true,
      emailRedirectTo: isNativeApp()
        ? NATIVE_REDIRECT
        : location.origin + location.pathname,
    },
  });
  if (error)
    return { ok: false, msg: friendly(error, "Couldn't send a code.") };
  return { ok: true };
}

export async function verifyCode(email, code) {
  let { data, error } = await sb().auth.verifyOtp({
    email,
    token: code,
    type: "email",
  });
  if (error) return { ok: false, msg: friendly(error, "Couldn't sign in.") };
  set(data && data.session);
  return { ok: true };
}

// Google or Apple. On the web this leaves the page and comes back signed
// in; in the iPhone app it opens a browser sheet and comes back through
// NATIVE_REDIRECT.
export async function signInWith(provider) {
  if (isNativeApp()) {
    let { data, error } = await sb().auth.signInWithOAuth({
      provider,
      options: { redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true },
    });
    if (error) return { ok: false, msg: friendly(error, "Couldn't sign in.") };
    await Browser.open({ url: data.url, presentationStyle: "popover" });
    return { ok: true };
  }
  let { error } = await sb().auth.signInWithOAuth({
    provider,
    options: { redirectTo: location.origin + location.pathname },
  });
  if (error) return { ok: false, msg: friendly(error, "Couldn't sign in.") };
  return { ok: true };
}

function listenForNativeRedirect() {
  CapApp.addListener("appUrlOpen", async ({ url }) => {
    if (!url || !url.startsWith(NATIVE_REDIRECT)) return;
    try {
      await Browser.close();
    } catch {}
    let m = url.match(/[?&#]code=([^&#]+)/);
    if (m) {
      let { data } = await sb().auth.exchangeCodeForSession(
        decodeURIComponent(m[1]),
      );
      set(data && data.session);
    }
  }).catch(() => {});
}

export async function signOut() {
  try {
    await sb().auth.signOut({ scope: "local" });
  } catch {}
  set(null);
}

// Deleting an account only marks it: the server keeps everything for 30 days
// and then erases it (see supabase/schema.sql). Signing in before then and
// choosing to keep it takes the mark off.
export async function requestDeletion() {
  let { data, error } = await sb().rpc("request_account_deletion");
  if (error)
    return {
      ok: false,
      msg: missingSql(error)
        ? "Nothing was deleted. Account deletion isn't set up on the server yet: run the latest supabase/schema.sql in Supabase first."
        : friendly(error, "Couldn't delete the account."),
    };
  return { ok: true, on: data };
}

// `on`: when the account will be erased, or null if it isn't marked.
export async function deletionStatus() {
  try {
    let { data, error } = await sb().rpc("account_deletion_date");
    return error ? { ok: false } : { ok: true, on: data || null };
  } catch {
    return { ok: false };
  }
}

export async function keepAccount() {
  let { error } = await sb().rpc("cancel_account_deletion");
  if (error)
    return { ok: false, msg: friendly(error, "Couldn't restore the account.") };
  return { ok: true };
}

// ---- Steps from an iPhone Shortcut ------------------------------------
// The Shortcut posts "yyyy-MM-dd,count" lines with a step key to the
// add_steps function (see supabase/schema.sql). Only a hash of the key is
// stored on the server; this device keeps the key so it can be copied again.

export const stepsEndpoint = () => conf().url + "/rest/v1/rpc/add_steps";
export const publicKey = () => conf().key;
const STEP_KEY = "liftlog-step-key-";
export const savedStepKey = (acctId) => {
  try {
    return localStorage.getItem(STEP_KEY + acctId) || "";
  } catch {
    return "";
  }
};
const missingSql = (e) =>
  e &&
  (e.code === "PGRST202" ||
    /could not find the function/i.test(e.message || ""));
const SQL_MSG =
  "Steps aren't set up on the server yet. Run the latest supabase/schema.sql in Supabase first.";

export async function stepKeyInfo() {
  let { data, error } = await sb().rpc("step_key_info");
  if (error)
    return {
      ok: false,
      msg: missingSql(error)
        ? SQL_MSG
        : friendly(error, "Couldn't check the step key."),
    };
  let r = (data && data[0]) || null;
  return { ok: true, info: r && { created: r.created_at, used: r.last_used } };
}

export async function createStepKey(acctId, profile) {
  let b = new Uint8Array(24);
  crypto.getRandomValues(b);
  let key =
    "lls_" +
    btoa(String.fromCharCode(...b))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  let { error } = await sb().rpc("set_step_key", {
    p_key: key,
    p_profile: profile,
  });
  if (error)
    return {
      ok: false,
      msg: missingSql(error)
        ? SQL_MSG
        : friendly(error, "Couldn't make a step key."),
    };
  try {
    localStorage.setItem(STEP_KEY + acctId, key);
  } catch {}
  return { ok: true, key };
}

export async function removeStepKey(acctId) {
  let { error } = await sb().rpc("remove_step_key");
  if (error)
    return {
      ok: false,
      msg: friendly(error, "Couldn't turn off the step key."),
    };
  try {
    localStorage.removeItem(STEP_KEY + acctId);
  } catch {}
  return { ok: true };
}
