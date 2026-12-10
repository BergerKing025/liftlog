import { DEFAULT_ROTATION } from "../constants.js";
import { nowISO, today } from "../lib/format.js";
import {
  buildDraft,
  draftHasProgress,
  ensureDraft,
  nextRoutine,
} from "./draft.js";
import {
  clearRoutineOverride,
  copyRoutineOverrides,
  deleteKey,
  moveKey,
  omitKey,
  renameKey,
} from "./exercises.js";

export const rotationOf = (t) =>
  (t.rotation || DEFAULT_ROTATION).filter((r) => t.plan[r]);

export const routineNameTaken = (t, name, except) =>
  Object.keys(t.plan).some(
    (r) => r !== except && r.toLowerCase() === name.toLowerCase(),
  );

// Most recent date a routine was done.
export function lastDone(t, name) {
  let d = null;
  (t.workouts || []).forEach((w) => {
    if (w.day === name && (!d || w.date > d)) d = w.date;
  });
  t.log.forEach((e) => {
    if (e.rt === name && (!d || e.date > d)) d = e.date;
  });
  return d;
}

export function createRoutine(m, name, from, inRotation) {
  let list = from && m.plan[from] ? [...m.plan[from]] : [];
  return ensureDraft({
    ...m,
    plan: { ...m.plan, [name]: list },
    routineOv: copyRoutineOverrides(m, from, name),
    startedAt: { ...(m.startedAt || {}), [name]: today() },
    rotation: inRotation
      ? [...(m.rotation || DEFAULT_ROTATION), name]
      : m.rotation || DEFAULT_ROTATION,
  });
}

export function toggleRotation(y, name) {
  let rot = y.rotation || DEFAULT_ROTATION;
  let on = rot.includes(name);
  let keys = Object.keys(y.plan);
  let next = {
    ...y,
    rotation: on
      ? rot.filter((r) => r !== name)
      : [...rot.filter((r) => keys.includes(r)), name],
  };
  return on &&
    next.draft &&
    next.draft.day === name &&
    !draftHasProgress(next.draft)
    ? {
        ...next,
        draft: buildDraft(next, nextRoutine(next), next.draft.deload, today()),
      }
    : next;
}

// New rotation order. Routines also take that order in the plan, so the
// routine buttons on Today match.
export function reorderRotation(y, order) {
  let plan = {};
  [...order, ...Object.keys(y.plan)].forEach((r) => {
    if (y.plan[r] && !plan[r]) plan[r] = y.plan[r];
  });
  return { ...y, rotation: order, plan };
}

export function renameRoutine(m, i, y) {
  let A = {};
  Object.keys(m.plan).forEach((B) => {
    A[B === i ? y : B] = m.plan[B];
  });
  return {
    ...m,
    plan: A,
    routineOv: moveKey(m.routineOv, i, y),
    startedAt: renameKey(m.startedAt, i, y),
    log: m.log.map((B) => (B.rt === i ? { ...B, rt: y, mt: nowISO() } : B)),
    workouts: (m.workouts || []).map((B) =>
      B.day === i ? { ...B, day: y } : B,
    ),
    rotation: (m.rotation || DEFAULT_ROTATION).map((B) => (B === i ? y : B)),
    lastDay: m.lastDay === i ? y : m.lastDay,
    draft: m.draft && m.draft.day === i ? { ...m.draft, day: y } : m.draft,
  };
}

export function deleteRoutine(m, i) {
  let A = { ...m.plan };
  delete A[i];
  let B = (m.rotation || DEFAULT_ROTATION).filter((V) => V !== i);
  return ensureDraft({
    ...m,
    plan: A,
    routineOv: deleteKey(m.routineOv, i),
    startedAt: omitKey(m.startedAt, i),
    rotation: B,
    lastDay: m.lastDay === i ? B[B.length - 1] || Object.keys(A)[0] : m.lastDay,
    draft: m.draft && m.draft.day === i ? null : m.draft,
  });
}

export function setRoutineList(m, routine, list) {
  let ov = m.routineOv;
  (m.plan[routine] || []).forEach((n) => {
    if (!list.includes(n))
      ov = clearRoutineOverride({ ...m, routineOv: ov }, routine, n);
  });
  return ensureDraft({
    ...m,
    plan: { ...m.plan, [routine]: list },
    routineOv: ov,
  });
}
