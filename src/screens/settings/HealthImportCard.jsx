import React from "react";
import { formatLongDate, formatShortDate } from "../../lib/format.js";
import { healthDirFor, loadHealth, useSteps } from "../../logic/health.js";
import { isNativeApp, readNativeSteps } from "../../logic/nativeHealth.js";

function CopyText({ text, notify, label }) {
  return (
    <span className="copyline">
      {!label && <span className="health-path">{text}</span>}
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

// Steps from Apple Health, sent to GitHub by an iPhone Shortcut.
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
          ? " New days are saved to GitHub so the website has them too."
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

export function HealthImportCard({ sync, uid, runSync, notify, first }) {
  if (isNativeApp())
    return (
      <NativeHealthCard
        uid={uid}
        runSync={runSync}
        notify={notify}
        first={first}
        synced={!!(sync.repo && sync.token)}
      />
    );
  return <ShortcutHealthCard {...{ sync, uid, runSync, notify, first }} />;
}

function ShortcutHealthCard({ sync, uid, runSync, notify, first }) {
  useSteps(uid, ""); // re-render when new numbers arrive
  let url = `https://api.github.com/repos/${sync.repo}/contents/${healthDirFor(sync, uid)}/steps-`;
  let days = Object.keys(loadHealth(uid).steps).sort();
  let B = ({ children }) => <span className="strong">{children}</span>;
  let C = ({ children }) => <span className="health-path">{children}</span>;
  let V = ({ children }) => <span className="sc-v">{children}</span>;
  return (
    <section className="card">
      <h2 className="disp">Steps from Apple Health</h2>
      <p className="small muted">
        {days.length
          ? `${days.length} days imported, latest ${formatShortDate(days[days.length - 1])}. Steps show on each day's page in the Log.`
          : "An iPhone Shortcut sends your daily steps to GitHub, and LiftLog picks them up when it syncs. Steps show on each day's page in the Log."}
      </p>
      <details className="setup-help">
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
              <Tips ids={["B"]} />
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
                <V>Encode</V> <V>Combined Text</V> with base64{" "}
                <span className="sc-more">›</span>
              </div>
              <div className="sc-sub">
                Tap › and set Line Breaks to <V>None</V>
              </div>
            </div>
          </div>
          <div className="sc-a">
            <span className="sc-n">6</span>
            <div className="grow">
              <div className="sc-t">
                Get contents of <span className="sc-url">{url}</span>
                <V>Current Date</V>
                <span className="sc-url">.csv</span>{" "}
                <span className="sc-more">›</span>
              </div>
              <CopyText text={url} notify={notify} label="Copy Address" />
              <div className="sc-sub">Tap › and set:</div>
              <div className="sc-d sc-kv">
                <span>Method</span>
                <span>
                  <V>PUT</V>
                </span>
                <span>Headers</span>
                <span>
                  <C>Authorization</C> = <C>Bearer YOUR_TOKEN</C>
                </span>
                <span>Request Body</span>
                <span>
                  <V>JSON</V>, with 3 Text fields:
                  <br />
                  <C>message</C> = Steps
                  <br />
                  <C>content</C> = <V>Base64 Encoded</V>
                  <br />
                  <C>branch</C> = {sync.branch || "main"}
                </span>
              </div>
              <Tips ids={["A", "B", "C"]} />
            </div>
          </div>
        </div>

        <h3 className="sc-h">2. The tricky parts</h3>
        <div className="sc-tip" id={"health-tip-A"}>
          <span className="sc-tipl">💡 Tip A</span>
          <b>Adding a blue variable box.</b> Tap where it goes so the keyboard
          opens. The row just above the keyboard lists variables (swipe it
          sideways). Tap one to insert it, like Repeat Item or Current Date.
        </div>
        <div className="sc-tip" id={"health-tip-B"}>
          <span className="sc-tipl">💡 Tip B</span>
          <b>Setting what a variable shows.</b> Tap the blue box after inserting
          it:
          <ul>
            <li>
              In the Text action, insert <B>Repeat Item</B>, tap it, and pick{" "}
              <B>Start Date</B>. Set Date Format to Custom: <C>yyyy-MM-dd</C>.
              Type a comma, insert Repeat Item again, tap it, and pick{" "}
              <B>Value</B>. That second box still reads Repeat Item afterward,
              which is fine.
            </li>
            <li>
              In the URL, insert <B>Current Date</B> after <C>steps-</C>, tap
              it, and set Date Format to Custom: <C>yyyyMMdd-HHmmss</C>. Then
              type <C>.csv</C>.
            </li>
          </ul>
        </div>
        <div className="sc-tip" id={"health-tip-C"}>
          <span className="sc-tipl">💡 Tip C</span>
          <b>Your token.</b> Use the same GitHub token as above, typed after{" "}
          <C>Bearer</C> and a space.
        </div>

        <h3 className="sc-h">3. Test it</h3>
        <p className="small">
          Tap ▶ in Shortcuts, then Sync Now in the GitHub Sync card. The line at
          the top of this card should say how many days were imported.
        </p>

        <h3 className="sc-h">4. Run it every night</h3>
        <p className="small">
          In Shortcuts, open Automation, add a <B>Time of Day</B> automation for
          late evening, choose <B>Run Immediately</B>, and pick LiftLog Steps.
        </p>
        <p className="muted small">
          Each run sends the last 14 days, so a missed night fills in. LiftLog
          removes old copies from GitHub after reading them.
          {first
            ? ` To bring in earlier days, change the filter once to Start Date is after ${formatLongDate(first)} (your first workout), run it, then change it back.`
            : ""}
        </p>
      </details>
    </section>
  );
}
