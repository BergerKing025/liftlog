import React, { useState } from "react";
import { useAccount } from "../../sync/cloud.js";
import { PRICE_LIFETIME, PRICE_MONTHLY, trialInfo } from "../../logic/plan.js";

const PLANS = [
  {
    id: "month",
    name: "Monthly",
    note: "Cancel anytime",
    price: PRICE_MONTHLY + "/mo",
  },
  {
    id: "life",
    name: "Lifetime",
    note: "Pay once, yours for good",
    price: PRICE_LIFETIME,
    badge: "Best value",
  },
];

const PERKS = [
  ["Smart targets", " for every set, every session"],
  ["Programs", ", weekly muscle goals and medals"],
  ["Sync", " between iPhone and the website"],
  ["Steps", " from Apple Health"],
];

// Plans and the trial. Buying isn't switched on yet (it needs the paid
// Apple Developer Program and StoreKit), so the buttons say so.
export function SubscriptionPage({ notify }) {
  let acct = useAccount();
  let [pick, setPick] = useState("life");
  let tr = trialInfo(acct);
  let soon = () =>
    notify("Purchases aren't available yet. Enjoy the free trial.");
  return (
    <React.Fragment>
      <h2 className="disp cat-title sub-title">Subscription</h2>
      <section className="card sub-trial">
        <div className="sub-trial-top">
          <span className="strong">Free trial</span>
          <span className="sub-left">
            {tr.left === 1 ? "1 day left" : `${tr.left} days left`}
          </span>
        </div>
        <div
          className="sub-bar"
          role="progressbar"
          aria-label="Trial used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(tr.used * 100)}
        >
          <div style={{ width: `${Math.round(tr.used * 100)}%` }} />
        </div>
        <p className="small">
          Ends {tr.ends}. After that, pick a plan to keep logging. Your history
          is always yours to view and export.
        </p>
      </section>
      <h2 className="sub-h">Choose a plan</h2>
      <div className="sub-plans" role="radiogroup" aria-label="Plans">
        {PLANS.map((p) => (
          <button
            key={p.id}
            role="radio"
            aria-checked={pick === p.id}
            className={"sub-plan" + (pick === p.id ? " on" : "")}
            onClick={() => setPick(p.id)}
          >
            <span className="sub-dot" aria-hidden="true" />
            <span className="sub-txt">
              <span className="sub-name">
                {p.name}
                {p.badge && <span className="sub-badge">{p.badge}</span>}
              </span>
              <span className="small muted">{p.note}</span>
            </span>
            <span className="sub-price">{p.price}</span>
          </button>
        ))}
      </div>
      <button className="btn sub-buy" onClick={soon}>
        {pick === "life"
          ? `Buy Lifetime for ${PRICE_LIFETIME}`
          : `Subscribe for ${PRICE_MONTHLY} a month`}
      </button>
      <ul className="sub-perks">
        {PERKS.map(([b, r]) => (
          <li key={b}>
            <span className="sub-check" aria-hidden="true">
              ✓
            </span>
            <span>
              <b>{b}</b>
              {r}
            </span>
          </li>
        ))}
      </ul>
      <div className="sub-links">
        <button className="link" onClick={soon}>
          Restore Purchases
        </button>
        <button className="link" onClick={soon}>
          Manage in App Store
        </button>
      </div>
      <p className="muted small sub-fine">
        Monthly renews automatically until cancelled in your Apple ID settings.
        Payment is charged to your Apple ID.
      </p>
    </React.Fragment>
  );
}
