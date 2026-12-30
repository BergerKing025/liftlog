import {
  DEFAULT_ROTATION,
  DEFAULT_WEEKLY_SET_GOALS,
  LEGACY_STATE_KEY,
} from "../constants.js";
import { DEFAULT_PLAN, PLAN_VERSION } from "../data/exercises.js";
import {
  DEMO_VERSION,
  applyIdFixes,
  migrateFromV1,
  seedState,
} from "../data/seed.js";
import {
  APPEARANCE_SETTINGS,
  LOCAL_ONLY_SETTINGS,
  deviceSettings,
} from "../sync/sync.js";
import { today } from "../lib/format.js";
import { computeAchievements } from "./achievements.js";
import { ensureKaiju, starterKaiju } from "./kaiju.js";
import { buildDraftItem, draftHasProgress, ensureDraft } from "./draft.js";
import { DEFAULT_USER_ID, DEMO_USER_ID, stateKeyFor } from "./users.js";

export const newId = (t = 0) =>
  "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + t;

// Older builds filled a new profile with age 29 and 153 lb. Clear those
// placeholders on profiles that have never logged anything.
function blankProfile(t) {
  let p = { sex: "male", ...((t.settings || {}).profile || {}) };
  if (!(t.log || []).length && p.age === 29 && p.weight === 153) {
    delete p.age;
    delete p.weight;
  }
  return p;
}

export const ACH_VERSION = 3;

export function blankState() {
  let s = {
    v: 2,
    planV: PLAN_VERSION,
    rotation: [...DEFAULT_ROTATION],
    plan: JSON.parse(JSON.stringify(DEFAULT_PLAN)),
    settings: {
      maxDumbbell: 50,
      rest: 90,
      restOn: false,
      restV: 2,
      appIcon: "tape",
      theme: "system",
      medalSort: "closest",
      weightLook: "plain",
      tapeColor: "#F4C20D",
      lookV: 2,
      weeklyGoal: 3,
      goalsV: 2,
      goals: JSON.parse(JSON.stringify(DEFAULT_WEEKLY_SET_GOALS)),
    },
    log: [],
    weights: [],
    workouts: [],
    baselines: {},
    frozen: {},
    notes: {},
    deleted: [],
    custom: {},
    overrides: {},
    routineOv: {},
    runGoals: {},
    vacations: [],
    startedAt: {},
    idFix: 1,
    lastDeload: today(),
    draft: null,
    kaiju: starterKaiju(today(), ""),
  };
  return ensureDraft(s);
}

// Custom bodyweight exercises logged with no weight become reps only, so
// they stop asking for a weight.
function bodyweightToReps(t) {
  let custom = t.custom || {};
  let changed = null;
  for (let [name, c] of Object.entries(custom)) {
    if (!c || c.type !== "Bodyweight" || (c.mode && c.mode !== "weight"))
      continue;
    let sets = (t.log || [])
      .filter((e) => e.ex === name)
      .flatMap((e) => e.sets || []);
    if (sets.some((x) => Number(x.w) > 0)) continue;
    changed = changed || { ...custom };
    changed[name] = {
      ...c,
      mode: "reps",
      inc: 2,
    };
  }
  return changed ? { ...t, custom: changed } : t;
}

function normalizeState(t, s) {
  if (
    ((t = {
      custom: {},
      overrides: {},
      routineOv: {},
      runGoals: {},
      vacations: [],
      startedAt: {},
      frozen: {},
      baselines: {},
      workouts: [],
      rotation: [...DEFAULT_ROTATION],
      weights: [],
      notes: {},
      deleted: [],
      ...t,
    }),
    (t.settings = {
      weekStart: 0,
      maxDumbbell: 50,
      rest: 90,
      restOn: false,
      appIcon: "tape",
      theme: "system",
      medalSort: "closest",
      weeklyGoal: 3,
      weightLook: "plain",
      tapeColor: "#F4C20D",
      palette: "forest",
      confetti: true,
      ...t.settings,
      goals: {
        ...DEFAULT_WEEKLY_SET_GOALS,
        ...((t.settings || {}).goals || {}),
      },
      profile: blankProfile(t),
      ...deviceSettings(),
    }),
    (t = applyIdFixes(t)),
    (t = bodyweightToReps(t)),
    (t.planV || 1) < PLAN_VERSION &&
      ((t = {
        ...t,
        plan: JSON.parse(JSON.stringify(DEFAULT_PLAN)),
        planV: PLAN_VERSION,
        rotation: [...DEFAULT_ROTATION],
      }),
      (t = ensureDraft(t))),
    // An untouched draft is rebuilt on load, so its suggestions are fresh.
    (!t.draft || !draftHasProgress(t.draft)) && (t = ensureDraft(t)),
    t.settings.goalsV !== 2)
  ) {
    let n = {
      ...t.settings.goals,
    };
    if (n.Back && n.Back[0] === 9 && n.Back[1] === 15) {
      n.Back = [9, 18];
    }
    t.settings = {
      ...t.settings,
      goals: n,
      goalsV: 2,
    };
  }
  if (
    (t.settings.restV !== 2 &&
      (t.settings = {
        ...t.settings,
        restV: 2,
        restOn: false,
      }),
    t.settings.lookV !== 2 &&
      (t.settings = {
        ...t.settings,
        lookV: 2,
        weightLook:
          (t.settings.weightLook || "tape") === "tape"
            ? "plain"
            : t.settings.weightLook,
      }),
    t.draft && t.draft.items)
  ) {
    let n = t.draft;
    t = {
      ...t,
      draft: {
        ...n,
        items: n.items.map((a) => ({
          ...buildDraftItem(t, a.name, n.deload, n.date || today(), n.day),
          sets: a.sets,
        })),
      },
    };
  }
  // Achievements added in a later version unlock quietly the first time,
  // so an update doesn't fire a pile of toasts for old workouts.
  if (t.achSeen && (t.achVer || 1) < ACH_VERSION) {
    let n = today();
    let a = { ...t.achSeen };
    try {
      computeAchievements(t, n)
        .filter((l) => l.unlocked && !a[l.id])
        .forEach((l) => {
          a[l.id] = l.date || n;
        });
    } catch {}
    t = { ...t, achSeen: a };
  }
  t = { ...t, achVer: ACH_VERSION };
  if (!t.achSeen) {
    let n = today();
    let a = {};
    try {
      computeAchievements(t, n)
        .filter((l) => l.unlocked)
        .forEach((l) => {
          a[l.id] = l.date || n;
        });
    } catch {}
    t = {
      ...t,
      achSeen: a,
    };
  }
  t = ensureKaiju(t, today());
  return {
    ...t,
    uid: s,
  };
}

// Look kept from the one-time reset, applied when a profile starts fresh.
export const RESET_LOOK_KEY = "liftlog-reset-look";

export async function loadState(t) {
  let s = null;
  let n = false;
  try {
    let a = await window.storage.get(stateKeyFor(t));
    if (a && a.value) {
      s = JSON.parse(a.value);
      n = true;
    }
  } catch {
    s = null;
  }
  // An older copy of the demo data is replaced, keeping its look.
  if (s && t === DEMO_USER_ID && s.demoV !== DEMO_VERSION) {
    let look = {};
    [...APPEARANCE_SETTINGS, ...LOCAL_ONLY_SETTINGS].forEach((k) => {
      if (s.settings && s.settings[k] !== void 0) look[k] = s.settings[k];
    });
    s = seedState();
    s = { ...s, settings: { ...s.settings, ...look } };
  }
  if (!s) {
    if (t === DEMO_USER_ID) {
      s = seedState();
    } else if (t === DEFAULT_USER_ID) {
      s = blankState();
      try {
        let a = await window.storage.get(LEGACY_STATE_KEY);
        if (a && a.value) {
          s = migrateFromV1(s, JSON.parse(a.value));
        }
      } catch {}
    } else {
      s = blankState();
    }
  }
  if (!n) {
    try {
      let look = JSON.parse(localStorage.getItem(RESET_LOOK_KEY) || "null");
      if (look) s = { ...s, settings: { ...(s.settings || {}), ...look } };
    } catch {}
  }
  return {
    state: normalizeState(s, t),
    had: n,
  };
}
