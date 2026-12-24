import { DEFAULT_ROTATION } from "../constants.js";
import { today } from "../lib/format.js";
import { draftHasProgress, ensureDraft } from "./draft.js";
import { allExerciseNames } from "./exercises.js";

// A program is a whole set of routines: the routines and their exercises,
// the rotation, per-routine goals and where the rotation is up to. The
// live one stays in state.plan / rotation / routineOv / lastDay, so the rest
// of the app doesn't change; the others are saved in state.programs.
// History is never touched by switching.

export const DEFAULT_PROGRAM_NAME = "My Program";

export const programName = (t) => t.programName || DEFAULT_PROGRAM_NAME;

const newId = () =>
  "pg" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const snapshot = (t) => ({
  id: t.programId || newId(),
  name: programName(t),
  plan: t.plan,
  rotation: t.rotation || DEFAULT_ROTATION,
  routineOv: t.routineOv || {},
  lastDay: t.lastDay || null,
});

export const programNameTaken = (t, name, exceptId) =>
  [snapshot(t), ...(t.programs || [])].some(
    (p) => p.id !== exceptId && p.name.toLowerCase() === name.toLowerCase(),
  );

export const canSwitchProgram = (t) => !(t.draft && draftHasProgress(t.draft));

// Make a saved program the live one and save the current one.
export function switchProgram(m, id) {
  let next = (m.programs || []).find((p) => p.id === id);
  if (!next) return m;
  let cur = snapshot(m);
  let started = { ...(m.startedAt || {}) };
  Object.keys(next.plan).forEach((r) => {
    if (!started[r]) started[r] = today();
  });
  return ensureDraft({
    ...m,
    draft: null,
    programs: [...(m.programs || []).filter((p) => p.id !== id), cur],
    programId: next.id,
    programName: next.name,
    plan: next.plan,
    rotation: next.rotation,
    routineOv: next.routineOv || {},
    lastDay: next.lastDay || null,
    startedAt: started,
  });
}

// Save a new program (not live yet). from: "copy", "empty" or a template id.
export function createProgram(m, name, from) {
  let p;
  if (from === "copy") {
    let s = snapshot(m);
    p = {
      ...s,
      plan: JSON.parse(JSON.stringify(s.plan)),
      routineOv: JSON.parse(JSON.stringify(s.routineOv)),
      lastDay: null,
    };
  } else {
    let tpl = PROGRAM_TEMPLATES.find((x) => x.id === from);
    // Leave out exercises this user doesn't have.
    let known = new Set(allExerciseNames(m));
    let plan = {};
    if (tpl)
      Object.keys(tpl.plan).forEach((r) => {
        plan[r] = tpl.plan[r].filter((x) => known.has(x));
      });
    p = tpl
      ? {
          plan,
          rotation: [...tpl.rotation],
          routineOv: JSON.parse(JSON.stringify(tpl.routineOv || {})),
        }
      : { plan: { "Day 1": [] }, rotation: ["Day 1"], routineOv: {} };
    p.lastDay = null;
  }
  p = { ...p, id: newId(), name };
  return {
    ...m,
    programId: m.programId || snapshot(m).id,
    programs: [...(m.programs || []), p],
  };
}

export function renameProgram(m, id, name) {
  if (!id || id === (m.programId || null) || id === "current")
    return { ...m, programName: name };
  return {
    ...m,
    programs: (m.programs || []).map((p) => (p.id === id ? { ...p, name } : p)),
  };
}

// Only saved (not live) programs can be deleted.
export function deleteProgram(m, id) {
  return { ...m, programs: (m.programs || []).filter((p) => p.id !== id) };
}

// Built-in starting points for a new program.
export const PROGRAM_TEMPLATES = [
  {
    id: "upper-lower",
    label: "Upper/Lower, 4 routines",
    blurb:
      "Each muscle about twice a week at 3 to 4 workouts a week, with more leg work.",
    rotation: ["Upper A", "Lower A", "Upper B", "Lower B"],
    plan: {
      "Upper A": [
        "Dumbbell Chest Press",
        "Diverging Lat Pulldown",
        "Dumbbell Shoulder Press",
        "Diverging Low Row",
        "Cable Lateral Raise",
        "Dumbbell Curl",
        "Triceps Cable Pulldown",
        "Abdominal Crunch",
      ],
      "Lower A": [
        "Hack Squat",
        "Leg Curl",
        "Leg Extension",
        "Back Extension",
        "Dumbbell Calf Raise",
        "Pallof Press",
      ],
      "Upper B": [
        "Incline Dumbbell Press",
        "Dumbbell Row",
        "Pec Fly",
        "Diverging Seated Row",
        "Rear Delt Fly",
        "Cable Overhead Tricep Extension",
        "Reverse Curl",
        "Dumbbell Shrug",
        "Wrist Curls",
      ],
      "Lower B": [
        "Leg Press",
        "Glute Extension",
        "Leg Curl",
        "Inner Thigh",
        "Outer Thigh",
        "Dumbbell Calf Raise",
        "Dumbbell Side Bend",
        "Farmer Carry",
      ],
    },
    // Rep goals that let stuck lifts move again.
    routineOv: {
      "Upper A": {
        "Cable Lateral Raise": { goal: 15 },
        "Dumbbell Curl": { goal: 10 },
        "Dumbbell Shoulder Press": { goal: 10 },
        "Diverging Low Row": { goal: 10 },
      },
      "Lower A": { "Hack Squat": { goal: 10 } },
      "Lower B": { "Leg Press": { sets: 4 } },
    },
  },
  {
    id: "ppl",
    label: "Push/Pull/Legs",
    blurb: "Three routines, each muscle about once a week.",
    rotation: ["Push", "Pull", "Legs"],
    plan: {
      Push: [
        "Dumbbell Chest Press",
        "Incline Dumbbell Press",
        "Dumbbell Shoulder Press",
        "Cable Lateral Raise",
        "Pec Fly",
        "Cable Overhead Tricep Extension",
        "Triceps Cable Pulldown",
      ],
      Pull: [
        "Diverging Lat Pulldown",
        "Dumbbell Row",
        "Diverging Low Row",
        "Rear Delt Fly",
        "Dumbbell Curl",
        "Reverse Curl",
        "Dumbbell Shrug",
      ],
      Legs: [
        "Leg Press",
        "Leg Extension",
        "Leg Curl",
        "Glute Extension",
        "Dumbbell Calf Raise",
        "Abdominal Crunch",
      ],
    },
  },
];
