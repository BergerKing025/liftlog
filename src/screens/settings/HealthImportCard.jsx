import React from "react";
import { formatShortDate } from "../../lib/format.js";
import { loadHealth, useSteps } from "../../logic/health.js";
import { isNativeApp, readNativeSteps } from "../../logic/nativeHealth.js";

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

// On the website, steps arrive from the iPhone app through the account.
function WebHealthCard({ uid }) {
  useSteps(uid, "");
  let days = Object.keys(loadHealth(uid).steps).sort();
  return (
    <section className="card">
      <h2 className="disp">Steps from Apple Health</h2>
      <p className="small muted">
        {days.length
          ? `${days.length} days of steps, latest ${formatShortDate(days[days.length - 1])}. `
          : ""}
        The LiftLog iPhone app reads your steps from Apple Health and saves them
        to your account, so they show here too.
      </p>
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
  return <WebHealthCard uid={uid} />;
}
