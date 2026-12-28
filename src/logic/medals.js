import {
  MAX_WEIGHT_GAIN_STEPS,
  MEDAL_TIERS,
  RUN_COUNT_MEDAL_TIERS,
  SET_MEDAL_TIERS,
  VOLUME_MEDAL_MULTIPLIERS,
} from "../constants.js";
import { niceRound, roundTo } from "../lib/format.js";
import { entriesFor, getExerciseConfig, realSets } from "./exercises.js";
import { avgReps } from "./progression.js";

function sessionVolumes(t, s, n) {
  return t.map((a) => ({
    sets: s ? 1 : realSets(a.sets).length,
    vol: s
      ? a.sets.reduce((l, o) => l + (o.w || 0), 0)
      : n
        ? realSets(a.sets).reduce((l, o) => l + o.r, 0)
        : a.sets.reduce((l, o) => l + (o.r > 0 ? o.r * o.w : 0), 0),
  }));
}

const STRENGTH_STANDARDS = {
  "Dumbbell Chest Press": [0.22, 0.33, 0.47, 0.66],
  "Incline Dumbbell Press": [0.2, 0.3, 0.42, 0.6],
  "Dumbbell Shoulder Press": [0.19, 0.28, 0.4, 0.56],
  "Dumbbell Lateral Raise": [0.05, 0.08, 0.12, 0.18],
  "Dumbbell Curl": [0.12, 0.17, 0.26, 0.38],
  "Incline Dumbbell Curl": [0.1, 0.15, 0.22, 0.32],
  "Cross Body Hammer Curl": [0.13, 0.19, 0.28, 0.41],
  "Reverse Curl": [0.08, 0.11, 0.17, 0.25],
  "Overhead Dumbbell Extension": [0.17, 0.26, 0.38, 0.55],
  "Dumbbell Skull Crusher": [0.1, 0.15, 0.22, 0.32],
  "Dumbbell Row": [0.22, 0.33, 0.48, 0.68],
  "Chest-Supported Dumbbell Row": [0.2, 0.3, 0.43, 0.61],
  "Dumbbell Shrug": [0.25, 0.38, 0.55, 0.78],
  "Dumbbell Pullover": [0.15, 0.24, 0.36, 0.52],
  "Dumbbell Side Bend": [0.2, 0.32, 0.5, 0.75],
  "Dumbbell Romanian Deadlift": [0.25, 0.38, 0.55, 0.78],
  "Single-Leg Dumbbell RDL": [0.12, 0.2, 0.3, 0.45],
  "Dumbbell Hip Thrust": [0.35, 0.55, 0.85, 1.25],
  "Goblet Squat": [0.25, 0.38, 0.55, 0.78],
  "Dumbbell Bulgarian Split Squat": [0.12, 0.2, 0.3, 0.45],
  "Dumbbell Step-Up": [0.12, 0.2, 0.3, 0.45],
  "Dumbbell Reverse Lunge": [0.15, 0.24, 0.36, 0.52],
  "Dumbbell Calf Raise": [0.25, 0.38, 0.55, 0.8],
  "Barbell Curl": [0.2, 0.3, 0.45, 0.65],
  "Leg Press": [1, 1.6, 2.3, 3.1],
  "Leg Extension": [0.4, 0.65, 1, 1.4],
  "Leg Curl": [0.3, 0.5, 0.75, 1.05],
  "Inner Thigh": [0.4, 0.65, 1, 1.4],
  "Outer Thigh": [0.4, 0.65, 1, 1.4],
  "Glute Extension": [0.3, 0.5, 0.8, 1.1],
  "Rotary Torso": [0.4, 0.65, 1, 1.4],
  "Abdominal Crunch": [0.45, 0.75, 1.15, 1.6],
  "Back Extension": [0.6, 1, 1.5, 2.1],
  "Diverging Seated Row": [0.45, 0.7, 1, 1.4],
  "Diverging Low Row": [0.45, 0.7, 1, 1.4],
  "Diverging Lat Pulldown": [0.5, 0.75, 1.05, 1.4],
  "Cable Lat Pulldown": [0.5, 0.75, 1, 1.35],
  "Converging Chest Press": [0.45, 0.7, 1, 1.4],
  "Converging Shoulder Press": [0.35, 0.55, 0.8, 1.1],
  "Pec Fly": [0.35, 0.55, 0.85, 1.2],
  "Seated Dip": [0.4, 0.65, 1, 1.4],
  "Triceps Extension": [0.25, 0.4, 0.65, 0.95],
  "Lateral Raise": [0.2, 0.33, 0.5, 0.75],
  "Rear Delt Fly": [0.25, 0.4, 0.6, 0.85],
  "Cable Lateral Raise": [0.06, 0.1, 0.16, 0.24],
  "Cable Overhead Tricep Extension": [0.25, 0.4, 0.6, 0.85],
  "Pallof Press": [0.12, 0.2, 0.32, 0.5],
};

const TYPE_STRENGTH_STANDARDS = {
  Dumbbell: [0.15, 0.24, 0.36, 0.52],
  DumbbellLower: [0.2, 0.32, 0.5, 0.72],
  Machine: [0.4, 0.65, 1, 1.4],
  Cable: [0.2, 0.32, 0.5, 0.72],
  Barbell: [0.3, 0.5, 0.8, 1.1],
};

const LOWER_BODY_MUSCLES = ["Quads", "Hamstrings", "Glutes", "Hips", "Calves"];

const RUN_MILE_MEDAL_TIERS = [10, 50, 150, 500];

const HOLD_MEDAL_TIERS = [30, 60, 120, 180];

const HOLD_VOLUME_MEDAL_TIERS = [600, 1800, 3600, 7200];

// Reps-only (bodyweight) lifts: total reps and most reps in one set.
const REPS_TOTAL_MEDAL_TIERS = [250, 750, 1500, 3000];
const REPS_BEST_MEDAL_TIERS = [15, 25, 35, 50];

export const latestWeighIn = (t) =>
  [...(t.weights || [])]
    .filter((s) => s && s.w > 0 && s.date)
    .sort((s, n) =>
      s.date < n.date
        ? 1
        : s.date > n.date
          ? -1
          : (s.mt || "") < (n.mt || "")
            ? 1
            : -1,
    )[0] || null;

export function getProfile(t) {
  let s = (t.settings && t.settings.profile) || {};
  let n = s.weightAuto === true;
  let a = n ? latestWeighIn(t) : null;
  return {
    sex: s.sex === "female" ? "female" : "male",
    age: s.age > 0 ? s.age : 29,
    weight: a ? a.w : s.weight > 0 ? s.weight : 153,
    weightAuto: n,
    weightFrom: a ? a.date : null,
    heightIn: s.heightIn > 0 ? s.heightIn : null,
    ageSet: s.age > 0,
    weightSet: !!a || s.weight > 0,
  };
}

export function strengthTargets(t, s) {
  let n = getExerciseConfig(t, s);
  if (n.mode === "time" || n.mode === "reps") {
    return null;
  }
  let a = LOWER_BODY_MUSCLES.includes(n.muscles[0]);
  let l = STRENGTH_STANDARDS[n.std || t];
  if (
    (l ||
      (l =
        n.type === "Dumbbell"
          ? a
            ? TYPE_STRENGTH_STANDARDS.DumbbellLower
            : TYPE_STRENGTH_STANDARDS.Dumbbell
          : TYPE_STRENGTH_STANDARDS[n.type]),
    !l)
  ) {
    return null;
  }
  let o = getProfile(s);
  let u = o.sex === "female" ? (a ? 0.8 : 0.58) : 1;
  let i =
    o.age < 20
      ? 0.9
      : o.age <= 39
        ? 1
        : Math.max(0.6, 1 - 0.012 * (o.age - 39));
  let r = [];
  l.forEach((f, h) => {
    let c = f * o.weight * u * i;
    let p = c < 25 ? 2.5 : c < 100 ? 5 : 10;
    let C = Math.max(p, roundTo(c, p));
    if (h && C <= r[h - 1]) {
      C = r[h - 1] + p;
    }
    r.push(C);
  });
  return r;
}

const estimateOneRepMax = (t, s) =>
  s > 0 && t > 0 ? (s === 1 ? t : t * (1 + Math.min(s, 12) / 30)) : 0;

const bestOneRepMax = (t) =>
  Math.max(0, ...realSets(t.sets).map((s) => estimateOneRepMax(s.w, s.r)));

export function computeMedals(t) {
  let s = [...new Set(t.log.map((a) => a.ex))];
  let n = [];
  s.forEach((a) => {
    let l = entriesFor(t.log, a);
    let o = a === "Run";
    let u = !o && getExerciseConfig(a, t).mode === "time";
    let rp = !o && getExerciseConfig(a, t).mode === "reps";
    let i = sessionVolumes(l, o, u || rp);
    let r = o || u || rp ? null : strengthTargets(a, t);
    let f = (v, N, S, w, b) => {
      // A zero threshold (no history to scale from) earns nothing.
      let L = w.filter((U) => U > 0 && S >= U).length;
      return {
        name: a,
        key: a + "|" + v,
        cat: v,
        label: N,
        total: S,
        th: w,
        level: L,
        tier: L ? MEDAL_TIERS[L - 1] : null,
        next: L < 4 ? w[L] : null,
        progress: L >= 4 ? 1 : w[L] ? S / w[L] : 0,
        provisional: false,
        timed: u,
        reps: rp,
        ...b,
      };
    };
    n.push(
      f(
        "sets",
        o ? "Runs" : "Sets",
        o ? l.length : i.reduce((v, N) => v + N.sets, 0),
        o ? RUN_COUNT_MEDAL_TIERS : SET_MEDAL_TIERS,
        {},
      ),
    );
    let h = t.baselines[a + "|vol"];
    let c = i.slice(-3);
    let p = c.reduce((v, N) => v + N.vol, 0) / c.length;
    let C = h ?? p;
    let k = o
      ? RUN_MILE_MEDAL_TIERS
      : u
        ? HOLD_VOLUME_MEDAL_TIERS
        : rp
          ? REPS_TOTAL_MEDAL_TIERS
          : r
            ? VOLUME_MEDAL_MULTIPLIERS.map((v, N) => niceRound(v * 22.5 * r[N]))
            : VOLUME_MEDAL_MULTIPLIERS.map((v) => niceRound(C * v));
    if (
      (n.push(
        f(
          "vol",
          o
            ? "Miles"
            : u
              ? "Time Held (sec)"
              : rp
                ? "Total Reps"
                : "Volume (lb)",
          i.reduce((v, N) => v + N.vol, 0),
          k,
          o || u || rp || r
            ? {
                standard: true,
              }
            : {
                provisional: h == null,
                typical: C,
              },
        ),
      ),
      !o)
    ) {
      let v = l
        .map((N) =>
          u
            ? avgReps(N)
            : rp
              ? Math.max(0, ...realSets(N.sets).map((x) => x.r))
              : Math.round(bestOneRepMax(N)),
        )
        .filter((N) => N > 0);
      if (v.length) {
        let N = v[0];
        let S = Math.max(...v);
        let w = u ? HOLD_MEDAL_TIERS : rp ? REPS_BEST_MEDAL_TIERS : r;
        if (!w) {
          let F = N < 25 ? 2.5 : 5;
          w = [];
          MAX_WEIGHT_GAIN_STEPS.forEach((z, H) =>
            w.push(Math.max(roundTo(N * (1 + z), F), (H ? w[H - 1] : N) + F)),
          );
        }
        let b = w.filter((F) => S >= F).length;
        let L = b ? w[b - 1] : 0;
        let U = b < 4 ? w[b] : null;
        n.push({
          name: a,
          key: a + "|max",
          cat: "max",
          label: u ? "Longest Hold" : rp ? "Most Reps in a Set" : "Max Weight",
          total: u ? +S.toFixed(1) : S,
          th: w,
          level: b,
          tier: b ? MEDAL_TIERS[b - 1] : null,
          next: U,
          progress: b >= 4 ? 1 : Math.max(0, Math.min(1, (S - L) / (U - L))),
          provisional: false,
          timed: u,
          reps: rp,
          start: N,
          gain: S / N - 1,
          standard: !!(u || rp || r),
          capped: !!(
            r &&
            U &&
            /Dumbbell/.test(getExerciseConfig(a, t).type) &&
            t.settings.maxDumbbell > 0 &&
            U > Math.round(t.settings.maxDumbbell * (1 + 12 / 30))
          ),
        });
      }
    }
  });
  return n;
}

export function computeBaselines(t) {
  let s = {
    ...t.baselines,
  };
  [...new Set(t.log.map((n) => n.ex))].forEach((n) => {
    let a = entriesFor(t.log, n);
    if (a.length < 3) {
      return;
    }
    let l = n + "|vol";
    if (s[l] == null) {
      let o = sessionVolumes(
        a,
        n === "Run",
        n !== "Run" && ["time", "reps"].includes(getExerciseConfig(n, t).mode),
      ).slice(-3);
      s[l] = +(o.reduce((u, i) => u + i.vol, 0) / o.length).toFixed(2);
    }
  });
  return s;
}

const medalDateCache = new Map();

export function firstDateAtLevel(t, s) {
  return firstDateWhen(t, "lvl" + s, (m) => m.some((i) => i.level >= s));
}

// First workout date on which `test(medals)` held, judging medals from the
// history up to that day. `key` names the test for caching.
export function firstDateWhen(t, key, test) {
  let n = [...new Set(t.log.map((u) => u.date))].sort();
  let a =
    key +
    "|" +
    t.log.length +
    "|" +
    ((t.log[t.log.length - 1] || {}).id || "") +
    "|" +
    JSON.stringify(getProfile(t)) +
    "|" +
    (t.settings && t.settings.maxDumbbell);
  if (medalDateCache.has(a)) {
    return medalDateCache.get(a);
  }
  let l = (u) =>
    test(
      computeMedals({
        ...t,
        log: t.log.filter((i) => i.date <= u),
      }),
    );
  let o = null;
  if (n.length && l(n[n.length - 1])) {
    let u = 0;
    let i = n.length - 1;
    for (; u < i;) {
      let r = (u + i) >> 1;
      if (l(n[r])) {
        i = r;
      } else {
        u = r + 1;
      }
    }
    o = n[u];
  }
  medalDateCache.set(a, o);
  if (medalDateCache.size > 40) {
    medalDateCache.delete(medalDateCache.keys().next().value);
  }
  return o;
}
