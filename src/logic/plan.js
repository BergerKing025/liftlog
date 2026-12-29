// Plans. Payments aren't switched on yet; for now everyone is on a free
// trial that starts when the account is made.
export const TRIAL_DAYS = 30;
// Subscriptions are on hold while the App Store release is paused. Set to
// true to bring back the trial banner, the Subscription page and the
// welcome-screen line.
export const SHOW_PLANS = false;

export const PRICE_MONTHLY = "$1.99";
export const PRICE_LIFETIME = "$24.99";

export function trialInfo(acct, now = Date.now()) {
  let start = acct && acct.since ? Date.parse(acct.since) : now;
  if (!(start > 0)) start = now;
  let end = start + TRIAL_DAYS * 864e5;
  let left = Math.max(0, Math.ceil((end - now) / 864e5));
  return {
    left,
    used: Math.min(1, Math.max(0, (now - start) / (TRIAL_DAYS * 864e5))),
    ends: new Date(end).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
    }),
  };
}
