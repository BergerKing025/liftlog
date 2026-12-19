import { Capacitor, registerPlugin } from "@capacitor/core";
import { loadHealth, mergeSteps } from "./health.js";
import { addDays, today } from "../lib/format.js";

// Inside the iPhone app, steps come straight from Apple Health (the Swift
// HealthPlugin in ios/App/App/CapacitorView.swift) instead of a Shortcut.
export const isNativeApp = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

const Health = registerPlugin("Health");

let asked = false;
let last = 0;

// Read daily steps from Apple Health and merge them into this device's
// copy. Returns true when something changed, so the next GitHub sync saves
// the new days to the history file for the website.
export async function readNativeSteps(uid, from, { force } = {}) {
  if (!uid || !isNativeApp()) return false;
  if (!force && Date.now() - last < 60e3) return false;
  last = Date.now();
  if (!asked) {
    asked = true;
    await Health.requestAuthorization();
  }
  let have = loadHealth(uid).steps;
  let n = today();
  // Everything since the first workout the first time, then the last two
  // weeks (late syncs from a watch can change recent days).
  let start = Object.keys(have).length
    ? addDays(n, -14)
    : from || addDays(n, -365);
  if (from && start < from) start = from;
  let res = await Health.dailySteps({ from: start, to: n });
  let steps = (res && res.steps) || {};
  let changed = Object.keys(steps).some((d) => have[d] !== steps[d]);
  if (changed) mergeSteps(uid, steps, "", from);
  return changed;
}
