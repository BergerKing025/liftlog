import { useEffect, useState } from "react";
import { DEFAULT_USER_ID, dirOf } from "./users.js";

// Daily numbers from Apple Health. An iPhone Shortcut writes a small CSV
// file ("2026-12-09,8123" per line) next to the sync file on GitHub, and
// each sync reads it into this device's storage. Kept out of the synced
// state, since GitHub already holds it.

const KEY = "liftlog-health-v1-";
const EVENT = "liftlog-health";

export const healthPathFor = (sync, uid) =>
  dirOf(sync.path) +
  (uid === DEFAULT_USER_ID ? "health.csv" : "health-" + uid + ".csv");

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
  saveHealth(uid, { steps: kept, etag: etag || "" });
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
