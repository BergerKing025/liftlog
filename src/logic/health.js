import { useEffect, useState } from "react";
import { healthKey, readDoc, writeDoc } from "../sync/cloud.js";
import { DEFAULT_USER_ID, DEMO_USER_ID, dirOf } from "./users.js";
import DEMO_STEPS from "../data/demo-steps.json";

// Daily step counts from Apple Health. The iPhone app reads them (see
// nativeHealth.js) and saves them to the account; every device keeps a
// copy so the charts work offline.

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

// Daily steps are saved to the account as one document per profile. Each
// day keeps the higher count: a day's steps only go up as the phone and
// watch catch up, so the higher number is the newer one.
export async function syncHealth(uid, from) {
  let h = loadHealth(uid);
  let key = healthKey(uid);
  for (let tries = 0; ; tries++) {
    let r = await readDoc(key);
    let saved = (r && r.doc && r.doc.steps) || {};
    let all = { ...saved };
    Object.keys(h.steps).forEach((d) => {
      if (!(all[d] >= h.steps[d])) all[d] = h.steps[d];
    });
    let kept = {};
    Object.keys(all).forEach((d) => {
      if (!from || d >= from) kept[d] = all[d];
    });
    let changed =
      Object.keys(kept).length !== Object.keys(saved).length ||
      Object.keys(kept).some((d) => saved[d] !== kept[d]);
    if (changed && Object.keys(kept).length) {
      try {
        await writeDoc(key, { steps: kept }, r && r.version);
      } catch (e) {
        if (e.status === 409 && tries < 2) continue;
        throw e;
      }
    }
    saveHealth(uid, { ...loadHealth(uid), steps: kept, etag: "" });
    return;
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
