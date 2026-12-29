import React from "react";

// In the demo (signed out, on the Demo profile) routines and programs can't
// be changed. App sets the flag; the routine screens show a note.
let locked = false;
export const setDemoLock = (on) => {
  locked = !!on;
};
export const demoLocked = () => locked;

export const DEMO_LOCK_MSG = "Sign in to make and change your own routines.";

export const DemoLockNote = () =>
  locked ? (
    <div className="notice demo-lock" role="note">
      <p className="small">
        <b>Routines are read-only in the demo.</b> {DEMO_LOCK_MSG}
      </p>
    </div>
  ) : null;

const shape = (s) =>
  JSON.stringify({
    p: Object.keys(s.plan || {}),
    r: s.rotation || null,
    n: s.programName || null,
    g: (s.programs || []).map((x) => [x.id, x.name, Object.keys(x.plan || {})]),
  });

// True if `b` has the same routines as `a`. Renaming an exercise changes the
// names inside routines without changing the routines, so that's allowed.
export function sameRoutines(a, b) {
  if (a.plan === b.plan && shape(a) === shape(b)) return true;
  if (shape(a) !== shape(b)) return false;
  let map = new Map();
  for (let r of Object.keys(a.plan || {})) {
    let x = a.plan[r] || [];
    let y = (b.plan || {})[r] || [];
    if (x.length !== y.length) return false;
    for (let i = 0; i < x.length; i++) {
      if (x[i] === y[i]) continue;
      if (map.has(x[i]) && map.get(x[i]) !== y[i]) return false;
      map.set(x[i], y[i]);
    }
  }
  let after = new Set(Object.values(b.plan || {}).flat());
  for (let [from, to] of map) {
    if (after.has(from)) return false; // moved, not renamed
    if ([...map.values()].filter((v) => v === to).length > 1) return false;
  }
  return true;
}
