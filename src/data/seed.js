import { DEFAULT_REP_GOAL } from "../constants.js";
import { nowISO, today } from "../lib/format.js";
import { checkAchievements } from "../logic/achievements.js";
import { ensureDraft } from "../logic/draft.js";
import { computeBaselines } from "../logic/medals.js";
import DEMO_STATE from "./demo-state.json";

// Starting data for the built-in "Demo" user (the one used when no sync
// token is set up). It's a LiftLog backup's `state`, exported 2026-12-08.
// To refresh it, replace demo-state.json with a newer export's `state`.
// Bump when demo-state.json changes so existing Demo profiles refresh.
export const DEMO_VERSION = 2;

export function seedState() {
  let s = JSON.parse(JSON.stringify(DEMO_STATE));
  s.demoV = DEMO_VERSION;
  // Count everything the demo has already earned as seen, so opening it
  // doesn't pop up a pile of achievements.
  s = checkAchievements(s, today()).state;
  return ensureDraft(s);
}

const ID_FIXES = {
  s0252: ["2026-11-12", "Run", "nmwdmkiqz57vk0"],
  s0253: ["2026-11-12", "Leg Press", "nmwdmklk0a86q0"],
  s0254: ["2026-11-12", "Leg Extension", "nmwdmklk0msjd1"],
  s0255: ["2026-11-12", "Leg Curl", "nmwdmklk04twp2"],
  s0256: ["2026-11-12", "Inner Thigh", "nmwdmklk031n83"],
  s0257: ["2026-11-12", "Outer Thigh", "nmwdmklk0sbso4"],
  s0258: ["2026-11-12", "Dumbbell Calf Raise", "nmwdmklk0kq116"],
  s0259: ["2026-11-12", "Pallof Press", "nmwdmklk0tuej7"],
};

export function applyIdFixes(t) {
  if (t.idFix === 1) {
    return t;
  }
  let s = new Set(t.log.map((l) => l.id));
  let n = [];
  let a = [];
  t.log.forEach((l) => {
    let o = ID_FIXES[l.id];
    if (o && l.date === o[0] && l.ex === o[1]) {
      if (s.has(o[2])) {
        n.push({
          id: l.id,
          at: nowISO(),
        });
      } else {
        a.push({
          ...l,
          id: o[2],
        });
      }
      return;
    }
    a.push(l);
  });
  return {
    ...t,
    log: a,
    idFix: 1,
    deleted: [...(t.deleted || []), ...n],
  };
}

export function migrateFromV1(t, s) {
  let n = new Set(t.log.map((i) => i.date + "|" + i.ex));
  let a = (s.log || []).filter(
    (i) => String(i.id).startsWith("n") && !n.has(i.date + "|" + i.ex),
  );
  let l = {};
  Object.entries(s.custom || {}).forEach(([i, r]) => {
    l[i] = {
      muscles: r.muscles || [],
      type: r.type || "Dumbbell",
      sets: r.sets || 3,
      goal: DEFAULT_REP_GOAL,
      inc: r.inc || 5,
    };
  });
  let o = s.settings || {};
  let u = {
    ...t,
    log: [...t.log, ...a],
    custom: l,
    frozen: {},
    workouts: s.workouts || [],
    settings: {
      ...t.settings,
      maxDumbbell: o.maxDumbbell == null ? 50 : o.maxDumbbell,
      rest: o.rest == null ? 90 : o.rest,
    },
  };
  u.baselines = computeBaselines(u);
  return ensureDraft(u);
}
