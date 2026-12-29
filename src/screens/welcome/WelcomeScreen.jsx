import React, { useState } from "react";
import { EMAIL_CODES, SIGN_IN_APPLE, SIGN_IN_GOOGLE } from "../../config.js";
import { sendCode, signInWith, verifyCode } from "../../sync/cloud.js";

export const AppleLogo = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.9 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.24-.02 2.02-1.12 2.77-2.23.88-1.28 1.24-2.52 1.26-2.59-.03-.01-2.4-.92-2.42-3.66zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28z"
    />
  </svg>
);

export const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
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
);

const MailIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const Barbell = () => (
  <svg width="58" height="58" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="6" y="22" width="8" height="20" rx="2" fill="#F4C20D" />
    <rect x="15" y="16" width="9" height="32" rx="2" fill="#F4C20D" />
    <rect x="24" y="29" width="16" height="6" fill="#F4C20D" />
    <rect x="40" y="16" width="9" height="32" rx="2" fill="#F4C20D" />
    <rect x="50" y="22" width="8" height="20" rx="2" fill="#F4C20D" />
  </svg>
);

// The first screen for anyone not signed in: sign in, or try the demo.
export function WelcomeScreen({ onDemo }) {
  let [step, setStep] = useState("start"); // start | email | sent
  let [email, setEmail] = useState("");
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
    setStep("sent");
    setCode("");
  };
  let verify = async (e) => {
    e && e.preventDefault();
    if (code.length !== 6 || busy) return;
    setBusy(true);
    setErr("");
    let r = await verifyCode(email.trim(), code);
    setBusy(false);
    if (!r.ok) setErr(r.msg);
  };
  let provider = async (p) => {
    setErr("");
    let r = await signInWith(p);
    if (!r.ok) setErr(r.msg);
  };
  return (
    <div className="wel">
      <div className="wel-top">
        <div className="wel-logo">
          <Barbell />
        </div>
        <h1 className="wel-h">LiftLog</h1>
        <p className="wel-tag">
          Log every set. Know exactly what to lift next time.
        </p>
        <p className="wel-free">Free for your first month.</p>
      </div>
      <div className="wel-acts">
        {step === "start" && (
          <React.Fragment>
            {SIGN_IN_APPLE && (
              <button
                className="wel-btn wel-apple"
                onClick={() => provider("apple")}
              >
                <AppleLogo />
                Continue with Apple
              </button>
            )}
            {SIGN_IN_GOOGLE && (
              <button className="wel-btn" onClick={() => provider("google")}>
                <GoogleLogo />
                Continue with Google
              </button>
            )}
            <button
              className={
                "wel-btn" +
                (SIGN_IN_APPLE || SIGN_IN_GOOGLE ? "" : " wel-apple")
              }
              onClick={() => {
                setStep("email");
                setErr("");
              }}
            >
              <MailIcon />
              Continue with Email
            </button>
          </React.Fragment>
        )}
        {step === "email" && (
          <form className="wel-form" onSubmit={send}>
            <label className="wel-label" htmlFor="wel-email">
              Email
            </label>
            <input
              id="wel-email"
              className="wel-inp"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <button
              className="wel-btn wel-apple"
              type="submit"
              disabled={!ok || busy}
            >
              {busy
                ? "Sending…"
                : EMAIL_CODES
                  ? "Email Me a Code"
                  : "Email Me a Sign-In Link"}
            </button>
            <button
              type="button"
              className="wel-link"
              onClick={() => setStep("start")}
            >
              Back
            </button>
          </form>
        )}
        {step === "sent" && (
          <form className="wel-form" onSubmit={verify}>
            <p className="wel-note">
              {EMAIL_CODES
                ? "We sent a 6-digit code to "
                : "We sent a sign-in link to "}
              <b>{email.trim()}</b>
              {EMAIL_CODES
                ? "."
                : ". Open the email on this device and tap the link."}
            </p>
            {EMAIL_CODES && (
              <React.Fragment>
                <input
                  className="wel-inp wel-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-label="Code"
                  maxLength={6}
                  autoFocus
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                />
                <button
                  className="wel-btn wel-apple"
                  type="submit"
                  disabled={code.length !== 6 || busy}
                >
                  {busy ? "Checking…" : "Sign In"}
                </button>
              </React.Fragment>
            )}
            <button
              type="button"
              className={EMAIL_CODES ? "wel-link" : "wel-btn"}
              disabled={busy}
              onClick={() => send()}
            >
              {busy && !EMAIL_CODES ? "Sending…" : "Send Again"}
            </button>
            <button
              type="button"
              className="wel-link"
              onClick={() => setStep("email")}
            >
              Use Another Email
            </button>
          </form>
        )}
        {err && (
          <p className="wel-err" role="alert">
            {err}
          </p>
        )}
        {step === "start" && (
          <button className="wel-link wel-demo" onClick={onDemo}>
            Try the demo first
          </button>
        )}
      </div>
    </div>
  );
}
