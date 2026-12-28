import { fmtDuration, fmtNum, fmtThousands } from "../lib/format.js";
import { realSets } from "./exercises.js";
import { mostCommonWeight, totalReps } from "./progression.js";

export function personalBest(t, s, n) {
  if (!t.length || !realSets(s.sets).length) {
    return null;
  }
  if (n) {
    let h = (v) => Math.max(0, ...realSets(v.sets).map((N) => N.r));
    let c = (v) => realSets(v.sets).reduce((N, S) => N + S.r, 0);
    let p = Math.max(0, ...t.map(h));
    let C = h(s);
    if (p > 0 && C > p) {
      return {
        type: "hold",
        now: C,
        was: p,
      };
    }
    let k = Math.max(...t.map(c));
    return c(s) > k
      ? {
          type: "time",
          now: c(s),
          was: k,
        }
      : null;
  }
  let a = (h) =>
    Math.max(
      0,
      ...realSets(h.sets)
        .filter((c) => c.r >= 5)
        .map((c) => c.w),
    );
  let l = (h) => h.sets.reduce((c, p) => c + (p.r > 0 ? p.r * p.w : 0), 0);
  let o = Math.max(0, ...t.map(a));
  let u = a(s);
  if (o > 0 && u > o) {
    return {
      type: "weight",
      now: u,
      was: o,
    };
  }
  let i = mostCommonWeight(s.sets);
  let r = t.filter((h) => mostCommonWeight(h.sets) === i);
  if (r.length) {
    let h = Math.max(...r.map(totalReps));
    if (totalReps(s) > h) {
      return {
        type: "reps",
        now: totalReps(s),
        was: h,
        w: i,
      };
    }
  }
  let f = Math.max(...t.map(l));
  return l(s) > f
    ? {
        type: "volume",
        now: l(s),
        was: f,
      }
    : null;
}

export const describePR = (t) =>
  t.type === "weight"
    ? `${fmtNum(t.now)} lb, up from ${fmtNum(t.was)} lb`
    : t.type === "reps"
      ? t.w
        ? `${t.now} reps at ${fmtNum(t.w)} lb, up from ${t.was}`
        : `${t.now} total reps, up from ${t.was}`
      : t.type === "hold"
        ? `${fmtDuration(t.now)} longest hold, up from ${fmtDuration(t.was)}`
        : t.type === "time"
          ? `${fmtDuration(t.now)} total, up from ${fmtDuration(t.was)}`
          : `${fmtThousands(t.now)} lb moved, up from ${fmtThousands(t.was)} lb`;
