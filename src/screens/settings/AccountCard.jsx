import React, { useState } from "react";
import { cloudReady, setPassword, useAccount } from "../../sync/cloud.js";

const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const ago = (iso) => {
  let m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (!(m >= 0)) return "";
  if (m < 1) return "just now";
  if (m < 60) return m === 1 ? "1 minute ago" : `${m} minutes ago`;
  return when(iso);
};

// One line on the sync, for the Settings card and the Account page.
export function syncLine(sync, syncState) {
  if (syncState.state === "syncing") return { text: "Syncing…" };
  if (syncState.state === "error")
    return { text: `Couldn't sync: ${syncState.msg}`, bad: true };
  if (syncState.state === "offline")
    return { text: "Waiting for a connection" };
  let at = syncState.at || sync.lastAt;
  return { text: at ? `Synced ${ago(at)}` : "Not synced yet" };
}

const Check = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export function AccountCard({
  sync,
  saveSync,
  syncState,
  runSync,
  notify,
  isDemo,
  leave,
  signIn,
}) {
  let acct = useAccount();
  let [busy, setBusy] = useState(false);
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
  if (!acct)
    return (
      <section className="card">
        <h2 className="disp">You're trying the demo</h2>
        <p className="muted small">
          Sign in to start your own log. It's backed up to your account and
          shows up on all your devices.
        </p>
        <div className="row">
          <button className="btn" onClick={signIn}>
            Sign In
          </button>
        </div>
      </section>
    );
  let st = syncLine(sync, syncState);
  let via =
    acct.via === "apple" ? "Apple" : acct.via === "google" ? "Google" : "Email";
  return (
    <section className="card stack">
      <h2 className="disp">Account and Sync</h2>
      <div className="acct-who">
        <span className="acct-via">Signed in with {via}</span>
        <span className="acct-email">{acct.email || "Your account"}</span>
      </div>
      {isDemo ? (
        <p className="small strong">
          The Demo profile stays on this device and isn't synced.
        </p>
      ) : (
        <div className={"acct-status" + (st.bad ? " bad" : "")} role="status">
          {!st.bad && <Check />}
          {st.text}
        </div>
      )}
      <label className="chk">
        <input
          type="checkbox"
          checked={!!sync.auto}
          onChange={() => saveSync({ auto: !sync.auto })}
        />
        Sync automatically
      </label>
      <p className="muted small">
        Workouts save to your account a few seconds after you log them, and show
        up on your other devices. A workout in progress stays on this device
        until you finish it.
      </p>
      <div className="acct-btns">
        <button
          className="btn"
          disabled={busy || syncState.state === "syncing"}
          onClick={async () => {
            let r = await runSync(true);
            notify(r.ok ? "Synced." : r.msg);
          }}
        >
          Sync Now
        </button>
        <button
          className="btn ghost"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await leave(false);
            notify("Signed out.");
          }}
        >
          {busy ? "Signing Out…" : "Sign Out"}
        </button>
      </div>
    </section>
  );
}

// Set or change the password (also for accounts made with a sign-in link).
export function PasswordCard({ notify }) {
  let acct = useAccount();
  let [open, setOpen] = useState(false);
  let [pw, setPw] = useState("");
  let [pw2, setPw2] = useState("");
  let [show, setShow] = useState(false);
  let [busy, setBusy] = useState(false);
  let [err, setErr] = useState("");
  if (!acct || acct.via !== "email") return null;
  let save = async (e) => {
    e.preventDefault();
    if (pw.length < 8) return setErr("Use at least 8 characters.");
    if (pw !== pw2) return setErr("The passwords don't match.");
    setBusy(true);
    setErr("");
    let r = await setPassword(pw);
    setBusy(false);
    if (!r.ok) return setErr(r.msg);
    setOpen(false);
    setPw("");
    setPw2("");
    notify("Password saved.");
  };
  return (
    <section className="card">
      <h2 className="disp">Password</h2>
      <p className="muted small">
        Sign in with your email and a password, or with a link sent to your
        email.
      </p>
      {!open ? (
        <div className="row">
          <button className="btn sm ghost" onClick={() => setOpen(true)}>
            Set a New Password
          </button>
        </div>
      ) : (
        <form className="acct-form" onSubmit={save} noValidate>
          <label className="field">
            New password
            <input
              className="inp"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              autoFocus
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="At least 8 characters"
            />
          </label>
          <label className="field">
            Confirm new password
            <input
              className="inp"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              placeholder="Type it again"
            />
          </label>
          <label className="chk small">
            <input
              type="checkbox"
              checked={show}
              onChange={() => setShow(!show)}
            />
            Show password
          </label>
          {err && (
            <p className="small strong bad-note" role="alert">
              {err}
            </p>
          )}
          <div className="row">
            <button className="btn sm" type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save Password"}
            </button>
            <button
              className="btn sm ghost"
              type="button"
              onClick={() => {
                setOpen(false);
                setPw("");
                setPw2("");
                setErr("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export function DeleteAccountCard({ notify, leave }) {
  let acct = useAccount();
  let [confirm, setConfirm] = useState(false);
  let [typed, setTyped] = useState("");
  let [busy, setBusy] = useState(false);
  if (!acct) return null;
  return (
    <section className="card">
      <h2 className="disp">Delete Account</h2>
      <p className="muted small">
        Deletes your account and everything saved to it. A paid plan is managed
        by Apple and must be cancelled there.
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
                let r = await leave(true);
                setBusy(false);
                if (r && r.ok) notify("Your account was deleted.");
                else notify((r && r.msg) || "Couldn't delete the account.");
              }}
            >
              {busy ? "Deleting…" : "Delete Forever"}
            </button>
            <button
              className="btn sm ghost"
              disabled={busy}
              onClick={() => setConfirm(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
