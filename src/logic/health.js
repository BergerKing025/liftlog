import { useEffect, useState } from "react";
import {
  githubDelete,
  githubList,
  githubReadText,
  githubWriteText,
} from "../sync/github.js";
import { DEFAULT_USER_ID, DEMO_USER_ID, dirOf } from "./users.js";
import DEMO_STEPS from "../data/demo-steps.json";

// Daily numbers from Apple Health. Each run of an iPhone Shortcut adds a
// small CSV file ("2026-12-09,8123" per line) to a folder next to the sync
// file on GitHub. Each sync folds new files into HISTORY_FILE in the same
// folder (every day ever imported), then deletes the Shortcut files. This
// device keeps a copy so the charts work offline.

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

// Named to sort after the Shortcut files, so older app versions keep it.
export const HISTORY_FILE = "zz-steps-history.csv";

const toCsv = (steps) =>
  Object.keys(steps)
    .sort()
    .map((d) => `${d},${steps[d]}`)
    .join("\n") + "\n";

// Read the history file and any new Shortcut files, merge them with this
// device's copy, save the full history back to GitHub, then delete the
// Shortcut files it now holds.
export async function pullHealth(sync, uid, from) {
  let dir = healthDirFor(sync, uid);
  let h = loadHealth(uid);
  let list = await githubList({ ...sync, path: dir }, h.etag);
  if (!list) return;
  let hist = list.find((f) => f.name === HISTORY_FILE);
  let files = list
    .filter((f) => f.name !== HISTORY_FILE && /\.(csv|txt)$/i.test(f.name))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  let saved = {};
  if (hist)
    saved = parseHealthCsv(await githubReadText({ ...sync, path: hist.path }));
  let fresh = {};
  for (let f of files) {
    let text = await githubReadText({ ...sync, path: f.path });
    Object.assign(fresh, parseHealthCsv(text));
  }
  // This device's copy, then what GitHub has, then the newest numbers.
  let all = { ...h.steps, ...saved, ...fresh };
  let kept = {};
  Object.keys(all).forEach((d) => {
    if (!from || d >= from) kept[d] = all[d];
  });
  let changed =
    !hist ||
    Object.keys(kept).length !== Object.keys(saved).length ||
    Object.keys(kept).some((d) => saved[d] !== kept[d]);
  let etag = list.etag;
  if (changed && Object.keys(kept).length) {
    await githubWriteText(
      { ...sync, path: dir + "/" + HISTORY_FILE },
      toCsv(kept),
      hist && hist.sha,
      "LiftLog steps history",
    );
    etag = "";
  }
  saveHealth(uid, { ...loadHealth(uid), steps: kept, etag, seen: {} });
  for (let f of files) {
    try {
      await githubDelete({ ...sync, path: f.path }, f.sha);
      etag = "";
    } catch {}
  }
  if (!etag) saveHealth(uid, { ...loadHealth(uid), etag: "" });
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
