import { useEffect, useState } from "react";
import { githubDelete, githubList, githubReadText } from "../sync/github.js";
import { DEFAULT_USER_ID, DEMO_USER_ID, dirOf } from "./users.js";
import DEMO_STEPS from "../data/demo-steps.json";

// Daily numbers from Apple Health. Each run of an iPhone Shortcut adds a
// small CSV file ("2026-12-09,8123" per line) to a folder next to the sync
// file on GitHub. Each sync reads any new files into this device's storage
// and deletes the old ones. Kept out of the synced state, since GitHub
// already holds it.

const KEY = "liftlog-health-v1-";
const EVENT = "liftlog-health";

export const healthDirFor = (sync, uid) =>
  dirOf(sync.path) + (uid === DEFAULT_USER_ID ? "health" : "health-" + uid);

export function parseHealthCsv(text) {
  let steps = {};
  String(text || "")
    .split(/\r?\n/)
    .forEach((line) => {
      let m = line.trim().match(/^(\d{4}-\d{2}-\d{2})\s*[,;\t]\s*([\d.,]+)/);
      if (!m) return;
      let n = Math.round(parseFloat(m[2].replace(/,(?=\d{3}\b)/g, "")));
      if (n >= 0 && n < 1000000) steps[m[1]] = n;
    });
  return steps;
}

export function loadHealth(uid) {
  try {
    let h = JSON.parse(localStorage.getItem(KEY + uid) || "null");
    if (h && h.steps) return h;
  } catch {}
  // Demo starts with real step counts from the export it was made from.
  if (uid === DEMO_USER_ID) return { steps: { ...DEMO_STEPS }, etag: "" };
  return { steps: {}, etag: "" };
}

export function saveHealth(uid, h) {
  try {
    localStorage.setItem(KEY + uid, JSON.stringify(h));
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: uid }));
  } catch {}
}

// Newer numbers win; days missing from the file are kept. Days before
// `from` (the first workout) are left out.
export function mergeSteps(uid, steps, etag, from) {
  let h = loadHealth(uid);
  let all = { ...h.steps, ...steps };
  let kept = {};
  Object.keys(all).forEach((d) => {
    if (!from || d >= from) kept[d] = all[d];
  });
  saveHealth(uid, { ...h, steps: kept, etag: etag || "" });
}

export const firstWorkoutDate = (t) =>
  t.log.length
    ? t.log.reduce((a, e) => (e.date < a ? e.date : a), t.log[0].date)
    : null;

export function useSteps(uid, date) {
  let read = () => (uid ? loadHealth(uid).steps[date] : undefined);
  let [v, setV] = useState(read);
  useEffect(() => {
    setV(read());
    let on = (e) => {
      if (!e.detail || e.detail === uid) setV(read());
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, [uid, date]);
  return v;
}

// Read new Shortcut files from GitHub, newest last, then delete all but
// the newest so the folder stays small.
export async function pullHealth(sync, uid, from) {
  let dir = healthDirFor(sync, uid);
  let h = loadHealth(uid);
  let list = await githubList({ ...sync, path: dir }, h.etag);
  if (!list) return;
  let files = list
    .filter((f) => /\.(csv|txt)$/i.test(f.name))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  let steps = {};
  for (let f of files) {
    if (h.seen && h.seen[f.sha]) continue;
    let text = await githubReadText({ ...sync, path: f.path });
    Object.assign(steps, parseHealthCsv(text));
  }
  mergeSteps(uid, steps, list.etag, from);
  let keep = files[files.length - 1];
  let seen = keep ? { [keep.sha]: 1 } : {};
  let after = loadHealth(uid);
  saveHealth(uid, { ...after, seen });
  for (let f of files.slice(0, -1)) {
    try {
      await githubDelete({ ...sync, path: f.path }, f.sha);
    } catch {}
  }
}

export const DEFAULT_STEP_GOAL = 8000;
export const stepGoalOf = (t) =>
  (t.settings && t.settings.stepGoal) || DEFAULT_STEP_GOAL;

// All imported daily steps for a user, kept up to date.
export function useAllSteps(uid) {
  let read = () => (uid ? loadHealth(uid).steps : {});
  let [v, setV] = useState(read);
  useEffect(() => {
    setV(read());
    let on = (e) => {
      if (!e.detail || e.detail === uid) setV(read());
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, [uid]);
  return v;
}
