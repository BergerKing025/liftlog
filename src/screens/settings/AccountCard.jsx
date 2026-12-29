import React, { useState } from "react";
import { EMAIL_CODES, SIGN_IN_APPLE, SIGN_IN_GOOGLE } from "../../config.js";
import {
  cloudReady,
  deleteAccount,
  sendCode,
  signInWith,
  signOut,
  verifyCode,
  useAccount,
} from "../../sync/cloud.js";

const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

function SignIn({ notify }) {
  let [email, setEmail] = useState("");
  let [sent, setSent] = useState("");
  let [code, setCode] = useState("");
  let [busy, setBusy] = useState(false);
  let [err, setErr] = useState("");
  let ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  let send = async (e) => {
    e && e.preventDefault();
    if (!ok || busy) return;
    setBusy(true);
    setErr("");
    let r = await sendCode(email.trim());
    setBusy(false);
    if (!r.ok) return setErr(r.msg);
    setSent(email.trim());
    setCode("");
  };
  let verify = async (e) => {
    e && e.preventDefault();
    if (code.length !== 6 || busy) return;
    setBusy(true);
    setErr("");
    let r = await verifyCode(sent, code);
    setBusy(false);
    if (!r.ok) return setErr(r.msg);
    notify("Signed in.");
  };
  let provider = async (p) => {
    setErr("");
    let r = await signInWith(p);
    if (!r.ok) setErr(r.msg);
  };
  return (
    <section className="card acct-card">
      <h2 className="disp">Sign In</h2>
      <p className="muted small">
        Sign in to back up your workouts and keep your devices in step. You can
        keep using LiftLog without an account; your data stays on this device.
      </p>
      {(SIGN_IN_APPLE || SIGN_IN_GOOGLE) && (
        <div className="acct-providers">
          {SIGN_IN_APPLE && (
            <button
              className="btn acct-apple"
              onClick={() => provider("apple")}
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.9 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.24-.02 2.02-1.12 2.77-2.23.88-1.28 1.24-2.52 1.26-2.59-.03-.01-2.4-.92-2.42-3.66zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28z"
                />
              </svg>
              Continue with Apple
            </button>
          )}
          {SIGN_IN_GOOGLE && (
            <button className="btn ghost" onClick={() => provider("google")}>
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M22.5 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.9a5.04 5.04 0 0 1-2.19 3.31v2.75h3.54c2.07-1.91 3.25-4.72 3.25-8.07z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.54-2.75c-.98.66-2.24 1.05-3.74 1.05-2.87 0-5.3-1.94-6.17-4.55H2.17v2.84A11 11 0 0 0 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.83 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.17a11 11 0 0 0 0 9.86l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.6 10.6 0 0 0 12 1 11 11 0 0 0 2.17 7.07l3.66 2.84C6.7 7.31 9.13 5.38 12 5.38z"
                />
              </svg>
              Continue with Google
            </button>
          )}
          <p className="acct-or muted small">or use your email</p>
        </div>
      )}
      {!sent ? (
        <form className="acct-form" onSubmit={send}>
          <label className="field">
            Email
            <input
              className="inp"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <button className="btn" type="submit" disabled={!ok || busy}>
            {busy
              ? "Sending…"
              : EMAIL_CODES
                ? "Email Me a Code"
                : "Email Me a Sign-In Link"}
          </button>
        </form>
      ) : EMAIL_CODES ? (
        <form className="acct-form" onSubmit={verify}>
          <p className="small">
            We sent an email to <span className="strong">{sent}</span>. Tap the
            link in it to sign in, or enter its 6-digit code here.
          </p>
          <label className="field">
            Code
            <input
              className="inp acct-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              autoFocus
            />
          </label>
          <div className="row">
            <button
              className="btn"
              type="submit"
              disabled={code.length !== 6 || busy}
            >
              {busy ? "Checking…" : "Sign In"}
            </button>
            <button
              className="btn ghost"
              type="button"
              disabled={busy}
              onClick={() => {
                setSent("");
                setErr("");
              }}
            >
              Use Another Email
            </button>
          </div>
          <button
            type="button"
            className="link small"
            disabled={busy}
            onClick={() => send()}
          >
            Send a new code
          </button>
        </form>
      ) : (
        <div className="acct-form">
          <p className="small">
            We sent a sign-in link to <span className="strong">{sent}</span>.
            Open the email on this device and tap the link.
          </p>
          <div className="row">
            <button className="btn" disabled={busy} onClick={() => send()}>
              {busy ? "Sending…" : "Send Again"}
            </button>
            <button
              className="btn ghost"
              disabled={busy}
              onClick={() => {
                setSent("");
                setErr("");
              }}
            >
              Use Another Email
            </button>
          </div>
        </div>
      )}
      {err && (
        <p className="small strong bad-note" role="alert">
          {err}
        </p>
      )}
    </section>
  );
}

export function AccountCard({
  sync,
  saveSync,
  syncState,
  runSync,
  notify,
  isDemo,
}) {
  let acct = useAccount();
  if (!cloudReady())
    return (
      <section className="card">
        <h2 className="disp">Account</h2>
        <p className="muted small">
          Accounts aren't switched on in this version of LiftLog yet. Your data
          is saved on this device.
        </p>
      </section>
    );
  if (!acct) return <SignIn notify={notify} />;
  let status =
    syncState.state === "syncing"
      ? "Syncing…"
      : syncState.state === "error"
        ? `Couldn't sync: ${syncState.msg} Your data is safe on this device.`
        : syncState.state === "offline"
          ? "Waiting for a connection."
          : syncState.at || sync.lastAt
            ? `Last synced ${when(syncState.at || sync.lastAt)}.`
            : "Ready to sync.";
  let via =
    acct.via === "apple" ? "Apple" : acct.via === "google" ? "Google" : "email";
  return (
    <section className="card">
      <h2 className="disp">Account</h2>
      <p className="small">
        Signed in as <span className="strong">{acct.email || "you"}</span>
        {" with " + via + "."}
      </p>
      {isDemo && (
        <p className="small strong">
          The Demo profile stays on this device and isn't synced. Switch to your
          own profile in Users to sync it.
        </p>
      )}
      <p className="small" role="status">
        {status}
      </p>
      <label className="chk small">
        <input
          type="checkbox"
          checked={!!sync.auto}
          onChange={() => saveSync({ auto: !sync.auto })}
        />
        Sync automatically after changes
      </label>
      <p className="muted small">
        Changes are saved to your account a few seconds after you make them, and
        changes from your other devices are merged in so nothing is lost. A
        workout in progress stays on this device until you finish it.
      </p>
      <div className="row">
        <button
          className="btn sm"
          disabled={syncState.state === "syncing"}
          onClick={async () => {
            let r = await runSync(true);
            notify(r.ok ? "Synced." : r.msg);
          }}
        >
          Sync Now
        </button>
        <button
          className="btn sm ghost"
          onClick={async () => {
            await signOut();
            notify("Signed out. Your data is still on this device.");
          }}
        >
          Sign Out
        </button>
      </div>
    </section>
  );
}

// Shown last on the page, after the steps card.
export function DeleteAccountCard({ saveSync, notify }) {
  let acct = useAccount();
  let [confirm, setConfirm] = useState(null);
  let [typed, setTyped] = useState("");
  let [busy, setBusy] = useState(false);
  if (!acct) return null;
  return (
    <section className="card">
      <h2 className="disp">Delete Account</h2>
      <p className="muted small">
        Deletes your account and everything saved to it. Data on this device
        stays until you reset the app in Your Data.
      </p>
      {!confirm ? (
        <div className="row">
          <button
            className="btn sm ghost danger"
            onClick={() => {
              setConfirm(true);
              setTyped("");
            }}
          >
            Delete Account
          </button>
        </div>
      ) : (
        <div className="acct-form">
          <label className="field">
            Type DELETE to confirm
            <input
              className="inp"
              value={typed}
              autoCapitalize="characters"
              onChange={(e) => setTyped(e.target.value)}
            />
          </label>
          <div className="row">
            <button
              className="btn sm danger-solid"
              disabled={typed.trim() !== "DELETE" || busy}
              onClick={async () => {
                setBusy(true);
                let r = await deleteAccount();
                setBusy(false);
                if (r.ok) {
                  saveSync({ lastAt: "", lastHash: "", account: "" });
                  setConfirm(null);
                  notify("Your account was deleted.");
                } else notify(r.msg);
              }}
            >
              {busy ? "Deleting…" : "Delete Forever"}
            </button>
            <button
              className="btn sm ghost"
              disabled={busy}
              onClick={() => setConfirm(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
