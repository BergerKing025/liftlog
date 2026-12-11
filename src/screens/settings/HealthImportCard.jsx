import React, { useState } from "react";
import { formatLongDate, formatShortDate } from "../../lib/format.js";
import { healthPathFor, useSteps, loadHealth } from "../../logic/health.js";
import {
  GitHubError,
  githubCreateText,
  githubReadText,
} from "../../sync/github.js";

// Steps from Apple Health, written to GitHub by an iPhone Shortcut.
export function HealthImportCard({ sync, uid, runSync, notify, first }) {
  let [busy, setBusy] = useState(false);
  useSteps(uid, ""); // re-render when new numbers arrive
  let path = healthPathFor(sync, uid);
  let url = `https://api.github.com/repos/${sync.repo}/contents/${path}`;
  let days = Object.keys(loadHealth(uid).steps).sort();
  let create = async () => {
    setBusy(true);
    try {
      let conf = { ...sync, path };
      let f = await githubReadText(conf);
      if (f) {
        notify("The steps file is already on GitHub.");
      } else {
        await githubCreateText(conf, "", "Create LiftLog steps file");
        notify("Steps file created on GitHub.");
      }
    } catch (e) {
      notify(e instanceof GitHubError ? e.message : "Couldn't reach GitHub.");
    }
    setBusy(false);
  };
  return (
    <section className="card">
      <h2 className="disp">Steps from Apple Health</h2>
      <p className="small muted">
        {days.length
          ? `${days.length} days imported, latest ${formatShortDate(days[days.length - 1])}. Steps show on each day's page in the Log.`
          : "An iPhone Shortcut copies your daily steps to GitHub, and LiftLog picks them up when it syncs. Steps show on each day's page in the Log."}
      </p>
      <div className="row">
        <button className="btn sm" disabled={busy} onClick={create}>
          Create Steps File
        </button>
        <button className="btn ghost sm" onClick={() => runSync(true)}>
          Sync Now
        </button>
      </div>
      <details className="setup-help">
        <summary className="strong">How to set up the Shortcut</summary>
        <ol className="small setup-steps">
          <li>
            Tap <span className="strong">Create Steps File</span> above. You
            only need to do this once. It makes{" "}
            <span className="health-path">{path}</span> in your repository.
          </li>
          <li>
            In the Shortcuts app, make a new shortcut named{" "}
            <span className="strong">LiftLog Steps</span>.
          </li>
          <li>
            Add <span className="strong">Find Health Samples</span>. Set Type to
            Steps, add the filter Start Date is in the last 14 days, set Group
            By to Day, and Sort by Start Date.
          </li>
          <li>
            Add <span className="strong">Repeat with Each</span> for the Health
            Samples. Inside the repeat, add these four actions in order:
            <ul>
              <li>
                <span className="strong">Get Details of Health Sample.</span> It
                reads Get [Detail] from [Health Sample]. Tap the first blue word
                and choose Start Date. Tap the second and choose Repeat Item.
              </li>
              <li>
                <span className="strong">Format Date.</span> Set Date Format to
                Custom and the format to{" "}
                <span className="health-path">yyyy-MM-dd</span>.
              </li>
              <li>
                <span className="strong">Get Details of Health Sample</span>{" "}
                again. Choose Value for the first blue word and Repeat Item for
                the second.
              </li>
              <li>
                <span className="strong">Text.</span> Tap in the box, insert the
                Formatted Date variable, type a comma, then insert the Health
                Sample Details variable (the Value). It should look like{" "}
                <span className="health-path">2026-12-09,8123</span> when it
                runs.
              </li>
            </ul>
          </li>
          <li>
            After the repeat, add <span className="strong">Combine Text</span>{" "}
            (Repeat Results) with New Lines, then{" "}
            <span className="strong">Base64 Encode</span> with Line Breaks set
            to None.
          </li>
          <li>
            Add <span className="strong">Get Contents of URL</span> with{" "}
            <span className="health-path">{url}</span>. Method GET, and a header
            named Authorization with the value{" "}
            <span className="health-path">Bearer YOUR_TOKEN</span> (the same
            token as above). Then add{" "}
            <span className="strong">Get Dictionary Value</span> for the key{" "}
            <span className="health-path">sha</span>.
          </li>
          <li>
            Add another <span className="strong">Get Contents of URL</span> with
            the same address and header, Method PUT, and Request Body JSON with
            four text fields: <span className="health-path">message</span> set
            to Steps, <span className="health-path">content</span> set to the
            Base64 Encoded result, <span className="health-path">branch</span>{" "}
            set to {sync.branch || "main"}, and{" "}
            <span className="health-path">sha</span> set to the Dictionary
            Value.
          </li>
          <li>
            Run it once, then tap Sync Now. Your steps should appear here.
          </li>
          <li>
            To run it daily, open Automation in Shortcuts, add a Time of Day
            automation for late evening, choose Run Immediately, and pick
            LiftLog Steps.
          </li>
        </ol>
        <p className="muted small">
          Each run sends the last 14 days, so a missed day fills in the next
          time it runs.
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
