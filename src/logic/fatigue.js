import { MUSCLES } from "../constants.js";
import { daysBetween } from "../lib/format.js";
import { getExerciseConfig, realSets } from "./exercises.js";

export const FATIGUE_LABELS = [
  "Fresh",
  "Light",
  "Moderate",
  "Heavy",
  "Overloaded",
];

const FATIGUE_MIN = 0.5;

const recoveryDays = (t) => Math.min(6, 1.5 + 0.35 * t);

export function fatigueLevel(t, s) {
  let n = Math.max(1, (s && s[1]) || 1);
  let a = t / n;
  let l = t < FATIGUE_MIN ? 0 : a < 0.35 ? 1 : a < 0.7 ? 2 : a <= 1 ? 3 : 4;
  return {
    load: a,
    level: l,
    label: FATIGUE_LABELS[l],
  };
}

function recentSetsByMuscle(t, s) {
  let n = {};
  t.log.forEach((l) => {
    if (l.ex === "Run") {
      return;
    }
    let o = daysBetween(l.date, s);
    let u = realSets(l.sets || []).length;
    if (!(o < 0 || o > 7 || !u)) {
      getExerciseConfig(l.ex, t).muscles.forEach((i, r) => {
        let f = n[i] || (n[i] = {});
        f[o] = (f[o] || 0) + u * (r === 0 ? 1 : 0.5);
      });
    }
  });
  let a = {};
  Object.keys(n).forEach((l) => {
    a[l] = Object.keys(n[l]).map((o) => ({
      days: +o,
      sets: n[l][o],
    }));
  });
  return a;
}

const fatigueScore = (t, s = 0) =>
  t.reduce(
    (n, a) => n + a.sets * Math.max(0, 1 - (a.days + s) / recoveryDays(a.sets)),
    0,
  );

export function muscleFatigue(t, s) {
  let n = recentSetsByMuscle(t, s);
  let a = {};
  MUSCLES.forEach((l) => {
    let o = n[l] || [];
    let u = fatigueScore(o);
    let i = 0;
    for (; i < 8 && fatigueScore(o, i) >= FATIGUE_MIN;) {
      i++;
    }
    a[l] = {
      score: u,
      ready: i,
    };
  });
  return a;
}

export function daysSinceTrained(t, s) {
  let n = {};
  t.log.forEach((l) => {
    if (l.ex !== "Run") {
      getExerciseConfig(l.ex, t).muscles.forEach((o) => {
        if (!n[o] || l.date > n[o]) {
          n[o] = l.date;
        }
      });
    }
  });
  let a = {};
  Object.keys(n).forEach((l) => {
    a[l] = Math.max(0, daysBetween(n[l], s));
  });
  return a;
}

export function muscleAdvice(t) {
  let s = Object.keys(t);
  let n = s
    .filter((l) => t[l].level >= 2)
    .sort((l, o) => t[o].load - t[l].load)
    .slice(0, 3);
  let a = s
    .filter(
      (l) => t[l].band[0] > 0 && t[l].sets < t[l].band[0] && t[l].level <= 1,
    )
    .sort((l, o) => t[l].sets / t[l].band[0] - t[o].sets / t[o].band[0])
    .slice(0, 3);
  return {
    tired: n,
    rested: a,
  };
}
