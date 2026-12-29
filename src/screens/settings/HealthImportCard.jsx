import React from "react";
import { formatLongDate, formatShortDate } from "../../lib/format.js";
import { loadHealth, useSteps } from "../../logic/health.js";
import { isNativeApp, readNativeSteps } from "../../logic/nativeHealth.js";
import {
  createStepKey,
  publicKey,
  removeStepKey,
  savedStepKey,
  stepKeyInfo,
  stepsEndpoint,
  useAccount,
} from "../../sync/cloud.js";

// In the iPhone app, steps come from Apple Health directly.
function NativeHealthCard({ uid, runSync, notify, first, synced }) {
  useSteps(uid, "");
  let [busy, setBusy] = React.useState(false);
  let days = Object.keys(loadHealth(uid).steps).sort();
  return (
    <section className="card">
      <h2 className="disp">Steps from Apple Health</h2>
      <p className="small muted">
        {days.length
          ? `${days.length} days of steps, latest ${formatShortDate(days[days.length - 1])}. LiftLog reads Apple Health each time you open it.`
          : "LiftLog reads your daily steps from Apple Health each time you open it."}
        {synced
          ? " New days are saved to your account so the website has them too."
          : ""}
      </p>
      <button
        className="btn sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            let changed = await readNativeSteps(uid, first, { force: true });
            notify(changed ? "Steps updated." : "Steps are up to date.");
            if (changed && synced) runSync(false);
          } catch (e) {
            notify("Couldn't read Apple Health.");
          }
          setBusy(false);
        }}
      >
        {busy ? "Reading…" : "Read Steps Now"}
      </button>
      <p className="small muted">
        No steps showing? Open the Settings app, then Health, Data Access &
        Devices, LiftLog, and turn on Steps.
      </p>
    </section>
  );
}

function CopyText({ text, notify, label, show = true }) {
  return (
    <span className="copyline">
      {show && <span className="health-path">{text}</span>}
      <button
        className="btn ghost sm"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            notify("Copied.");
          } catch {
            notify("Couldn't copy. Select the text instead.");
          }
        }}
      >
        {label || "Copy"}
      </button>
    </span>
  );
}

// Buttons that jump to the matching tip below and flash it.
function Tips({ ids }) {
  let go = (L) => {
    let el = document.getElementById("health-tip-" + L);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  };
  return (
    <div className="sc-tips">
      {ids.map((L) => (
        <button key={L} className="sc-tipbtn" onClick={() => go(L)}>
          <span aria-hidden="true">💡</span>
          {"Tip " + L}
        </button>
      ))}
    </div>
  );
}

const when = (iso) => (iso ? formatShortDate(String(iso).slice(0, 10)) : "");

// On the website, an iPhone Shortcut sends daily steps to the account with
// a step key, and every device picks them up when it syncs.
function ShortcutHealthCard({ uid, runSync, notify, first }) {
  useSteps(uid, ""); // re-render when new numbers arrive
  let acct = useAccount();
  let acctId = acct && acct.id;
  let [info, setInfo] = React.useState(undefined); // undefined while loading
  let [err, setErr] = React.useState("");
  let [busy, setBusy] = React.useState(false);
  let [key, setKey] = React.useState(() =>
    acctId ? savedStepKey(acctId) : "",
  );
  React.useEffect(() => {
    if (!acctId) return;
    setKey(savedStepKey(acctId));
    stepKeyInfo().then((r) => {
      if (r.ok) setInfo(r.info);
      else {
        setInfo(null);
        setErr(r.msg);
      }
    });
  }, [acctId]);
  let make = async () => {
    setBusy(true);
    let r = await createStepKey(acctId, uid);
    setBusy(false);
    if (!r.ok) return setErr(r.msg);
    setErr("");
    setKey(r.key);
    setInfo({ created: new Date().toISOString(), used: null });
    notify(
      info ? "New step key made. Put it in the Shortcut." : "Step key made.",
    );
  };
  let off = async () => {
    setBusy(true);
    let r = await removeStepKey(acctId);
    setBusy(false);
    if (!r.ok) return setErr(r.msg);
    setKey("");
    setInfo(null);
    notify("Step key turned off.");
  };
  let days = Object.keys(loadHealth(uid).steps).sort();
  let url = stepsEndpoint();
  let B = ({ children }) => <span className="strong">{children}</span>;
  let C = ({ children }) => <span className="health-path">{children}</span>;
  let V = ({ children }) => <span className="sc-v">{children}</span>;
  return (
    <section className="card">
      <h2 className="disp">Steps from Apple Health</h2>
      <p className="small muted">
        {days.length
          ? `${days.length} days of steps, latest ${formatShortDate(days[days.length - 1])}. `
          : ""}
        An iPhone Shortcut sends your daily steps to your account, and LiftLog
        picks them up when it syncs. Steps show on each day's page in the Log.
      </p>

      <h3 className="sc-h">Your step key</h3>
      {err && <p className="small hk-err">{err}</p>}
      {info === undefined && !err && <p className="small muted">Checking…</p>}
      {info === null && !err && (
        <React.Fragment>
          <p className="small muted">
            The Shortcut uses this key to add steps to your account. It can't
            read or change anything else.
          </p>
          <button className="btn sm" disabled={busy} onClick={make}>
            {busy ? "Making…" : "Make a Step Key"}
          </button>
        </React.Fragment>
      )}
      {info && (
        <React.Fragment>
          <p className="small muted">
            {`Made ${when(info.created)}. `}
            {info.used ? `Last used ${when(info.used)}.` : "Not used yet."}
          </p>
          {key ? (
            <CopyText text={key} notify={notify} label="Copy Key" />
          ) : (
            <p className="small muted">
              This key was made on another device. Make a new one here if you
              need to copy it again; the old one stops working.
            </p>
          )}
          <div className="row">
            <button className="btn ghost sm" disabled={busy} onClick={make}>
              Make a New Key
            </button>
            <button className="btn ghost sm" disabled={busy} onClick={off}>
              Turn Off
            </button>
          </div>
        </React.Fragment>
      )}

      <details className="setup-help" style={{ marginTop: 12 }}>
        <summary className="strong">How to set up the Shortcut</summary>
        <h3 className="sc-h">1. Build this in the Shortcuts app</h3>
        <p className="small muted">
          Make a new shortcut named LiftLog Steps and add these actions, top to
          bottom. Blue boxes are things you tap and set.
        </p>
        <div className="sc">
          <div className="sc-a">
            <span className="sc-n">1</span>
            <div className="grow">
              <div className="sc-t">
                Find <V>Health Samples</V> where <V>All</V> of the following are
                true
              </div>
              <div className="sc-rows">
                <div>
                  Type <V>is</V> <V>Steps</V>
                </div>
                <div>
                  Start Date <V>is in the last</V> <V>14</V> <V>days</V>
                </div>
                <div className="sc-row">
                  <span>Unit</span>
                  <span className="sc-blue">count</span>
                </div>
                <div className="sc-row">
                  <span>Group by</span>
                  <span className="sc-blue">Day</span>
                </div>
                <div className="sc-row">
                  <span>Fill Missing</span>
                  <span className="sc-sw on" />
                </div>
                <div className="sc-row">
                  <span>Sort by</span>
                  <span className="sc-blue">Start Date</span>
                </div>
                <div className="sc-row">
                  <span>Order</span>
                  <span className="sc-blue">Oldest First</span>
                </div>
                <div className="sc-row">
                  <span>Limit</span>
                  <span className="sc-sw" />
                </div>
              </div>
            </div>
          </div>
          <div className="sc-a">
            <span className="sc-n">2</span>
            <div className="sc-t">
              Repeat with each item in <V>Health Samples</V>
            </div>
          </div>
          <div className="sc-a sc-in">
            <span className="sc-n">3</span>
            <div className="grow">
              <div className="sc-t">Text</div>
              <div className="sc-box">
                <V>Start Date</V>,<V>Repeat Item</V>
              </div>
              <Tips ids={["A", "B"]} />
            </div>
          </div>
          <div className="sc-a sc-end">End Repeat</div>
          <div className="sc-a">
            <span className="sc-n">4</span>
            <div className="sc-t">
              Combine <V>Repeat Results</V> with <V>New Lines</V>
            </div>
          </div>
          <div className="sc-a">
            <span className="sc-n">5</span>
            <div className="grow">
              <div className="sc-t">
                Get contents of <span className="sc-url">{url}</span>{" "}
                <span className="sc-more">›</span>
              </div>
              <CopyText
                text={url}
                notify={notify}
                label="Copy Address"
                show={false}
              />
              <div className="sc-sub">Tap › and set:</div>
              <div className="sc-d sc-kv">
                <span>Method</span>
                <span>
                  <V>POST</V>
                </span>
                <span>Headers</span>
                <span>
                  <C>apikey</C> = the app key{" "}
                  <CopyText
                    text={publicKey()}
                    notify={notify}
                    label="Copy App Key"
                    show={false}
                  />
                </span>
                <span>Request Body</span>
                <span>
                  <V>JSON</V>, with 2 Text fields:
                  <br />
                  <C>step_key</C> = your step key
                  <br />
                  <C>steps</C> = <V>Combined Text</V>
                </span>
              </div>
              <Tips ids={["A", "C"]} />
            </div>
          </div>
        </div>

        <h3 className="sc-h">2. The tricky parts</h3>
        <div className="sc-tip" id="health-tip-A">
          <span className="sc-tipl">💡 Tip A</span>
          <b>Adding a blue variable box.</b> Tap where it goes so the keyboard
          opens. The row just above the keyboard lists variables (swipe it
          sideways). Tap one to insert it, like Repeat Item or Combined Text.
        </div>
        <div className="sc-tip" id="health-tip-B">
          <span className="sc-tipl">💡 Tip B</span>
          <b>Setting what a variable shows.</b> In the Text action, insert{" "}
          <B>Repeat Item</B>, tap it, and pick <B>Start Date</B>. Set Date
          Format to Custom: <C>yyyy-MM-dd</C>. Type a comma, insert Repeat Item
          again, tap it, and pick <B>Value</B>. That second box still reads
          Repeat Item afterward, which is fine.
        </div>
        <div className="sc-tip" id="health-tip-C">
          <span className="sc-tipl">💡 Tip C</span>
          <b>Your step key.</b> Paste the key from Copy Key above into the{" "}
          <C>step_key</C> field. Treat it like a password: anyone with it can
          add steps to your account. If it leaks, tap Make a New Key and paste
          the new one in.
        </div>

        <h3 className="sc-h">3. Test it</h3>
        <p className="small">
          Tap ▶ in Shortcuts. It shows a number: how many days it sent. Then tap
          Sync Now in Account and Sync, and the line at the top of this card
          shows the new days.
        </p>

        <h3 className="sc-h">4. Run it every night</h3>
        <p className="small">
          In Shortcuts, open Automation, add a <B>Time of Day</B> automation for
          late evening, choose <B>Run Immediately</B>, and pick LiftLog Steps.
        </p>
        <p className="muted small">
          Each run sends the last 14 days, so a missed night fills in. Each day
          keeps its highest count.
          {first
            ? ` To bring in earlier days, change the filter once to Start Date is after ${formatLongDate(first)} (your first workout), run it, then change it back.`
            : ""}
        </p>
      </details>
    </section>
  );
}

export function HealthImportCard({ synced, uid, runSync, notify, first }) {
  if (isNativeApp())
    return (
      <NativeHealthCard
        uid={uid}
        runSync={runSync}
        notify={notify}
        first={first}
        synced={synced}
      />
    );
  return (
    <ShortcutHealthCard
      uid={uid}
      runSync={runSync}
      notify={notify}
      first={first}
    />
  );
}
