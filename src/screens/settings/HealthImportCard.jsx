import React from "react";
import { formatLongDate, formatShortDate } from "../../lib/format.js";
import { healthDirFor, loadHealth, useSteps } from "../../logic/health.js";

function CopyText({ text, notify }) {
  return (
    <span className="copyline">
      <span className="health-path">{text}</span>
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
        Copy
      </button>
    </span>
  );
}

// Steps from Apple Health, sent to GitHub by an iPhone Shortcut.
export function HealthImportCard({ sync, uid, runSync, notify, first }) {
  useSteps(uid, ""); // re-render when new numbers arrive
  let url = `https://api.github.com/repos/${sync.repo}/contents/${healthDirFor(sync, uid)}/steps-`;
  let days = Object.keys(loadHealth(uid).steps).sort();
  let B = ({ children }) => <span className="strong">{children}</span>;
  let C = ({ children }) => <span className="health-path">{children}</span>;
  return (
    <section className="card">
      <h2 className="disp">Steps from Apple Health</h2>
      <p className="small muted">
        {days.length
          ? `${days.length} days imported, latest ${formatShortDate(days[days.length - 1])}. Steps show on each day's page in the Log.`
          : "An iPhone Shortcut sends your daily steps to GitHub, and LiftLog picks them up when it syncs. Steps show on each day's page in the Log."}
      </p>
      <button className="btn ghost sm" onClick={() => runSync(true)}>
        Sync Now
      </button>
      <details className="setup-help">
        <summary className="strong">How to set up the Shortcut</summary>
        <p className="small muted">
          The finished shortcut has 6 actions. Blue words in Shortcuts are
          things you tap to change.
        </p>
        <ol className="small setup-steps">
          <li>
            In the Shortcuts app, tap <B>+</B> and name the new shortcut{" "}
            <B>LiftLog Steps</B>.
          </li>
          <li>
            Add <B>Find Health Samples</B>. Set the type to <B>Steps</B>, tap
            Add Filter and make it <B>Start Date is in the last 14 days</B>, and
            set <B>Group By</B> to <B>Day</B>.
          </li>
          <li>
            Add <B>Repeat with Each</B>. It picks up the Health Samples on its
            own.
          </li>
          <li>
            Inside the repeat, add one <B>Text</B> action and nothing else. In
            its box:
            <ul>
              <li>
                Tap the box, then tap <B>Repeat Item</B> in the bar above the
                keyboard.
              </li>
              <li>
                Tap the blue Repeat Item you just added. Choose{" "}
                <B>Start Date</B>, set Date Format to <B>Custom</B>, and type{" "}
                <C>yyyy-MM-dd</C>. Tap Done.
              </li>
              <li>Type a comma.</li>
              <li>
                Add <B>Repeat Item</B> again, tap it, and choose <B>Value</B>.
              </li>
            </ul>
          </li>
          <li>
            After End Repeat, add <B>Combine Text</B>. Set it to Repeat Results
            with <B>New Lines</B>.
          </li>
          <li>
            Add <B>Base64 Encode</B>. Tap the arrow on it and set Line Breaks to{" "}
            <B>None</B>.
          </li>
          <li>
            Add <B>Get Contents of URL</B>. For the URL:
            <ul>
              <li>
                Paste this address: <CopyText text={url} notify={notify} />
              </li>
              <li>
                Right after it, add the <B>Current Date</B> variable. Tap it,
                set Date Format to Custom, and type <C>yyyyMMdd-HHmmss</C>.
              </li>
              <li>
                Then type <C>.csv</C> at the end.
              </li>
            </ul>
            Tap the arrow on the action and set:
            <ul>
              <li>
                <B>Method:</B> PUT
              </li>
              <li>
                <B>Headers:</B> add one with the key <C>Authorization</C> and
                the value <C>Bearer YOUR_TOKEN</C>, using the same token as
                GitHub Sync above.
              </li>
              <li>
                <B>Request Body:</B> JSON, with three Text fields:{" "}
                <C>message</C> set to Steps, <C>content</C> set to the Base64
                Encoded variable, and <C>branch</C> set to{" "}
                {sync.branch || "main"}.
              </li>
            </ul>
          </li>
          <li>
            Tap the play button to run it, then tap Sync Now above. The count
            here should update.
          </li>
          <li>
            To run it every night, open the <B>Automation</B> tab in Shortcuts,
            add a <B>Time of Day</B> automation for late evening, choose{" "}
            <B>Run Immediately</B>, and pick LiftLog Steps.
          </li>
        </ol>
        <p className="muted small">
          Each run sends the last 14 days, so a missed night fills in the next
          time. LiftLog removes old copies from GitHub after reading them.
        </p>
        {first && (
          <p className="muted small">
            {`To bring in earlier days, change the filter once to Start Date is after ${formatLongDate(first)} (your first workout), run it, then change it back. Days before your first workout are never imported.`}
          </p>
        )}
      </details>
    </section>
  );
}
