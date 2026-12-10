import { daysBetween, fmtNum, pad2 } from "../lib/format.js";
import { entriesFor } from "./exercises.js";
import { weekStartDay, weekStartOf } from "./schedule.js";

export function suggestRun(t, s) {
  let n = t.runGoals || {};
  let a = n.step > 0 ? n.step : 0.1;
  let l = n.dist > 0 ? n.dist : null;
  let o = entriesFor(t.log, "Run");
  if (!o.length) {
    let C = l ? Math.min(0.5, l) : 0.5;
    return {
      dist: C,
      time: C * 12,
      why: "Start easy. A comfortable pace and a short distance.",
    };
  }
  let u = o[o.length - 1];
  let i = u.sets[0] || {
    r: 5,
    w: 0.5,
  };
  let r = daysBetween(u.date, s);
  let f = runMinutes(i) || 6;
  let h = o.length > 1 ? o[o.length - 2].sets[0] : null;
  let c = (C) => Math.round(C * (f / i.w) * 60) / 60;
  let p = (C) => {
    let k = +(C + a).toFixed(2);
    return l ? Math.min(l, k) : k;
  };
  if (l && i.w >= l) {
    return {
      dist: l,
      time: c(l),
      why: "You've reached your distance goal. Keep repeating it, or raise the goal on the Run page.",
    };
  }
  if (r >= 14) {
    return {
      dist: i.w,
      time: f,
      why: `It's been ${r} days. Repeat your last distance before adding more.`,
    };
  }
  if (h && i.w >= h.w) {
    let C = p(i.w);
    return {
      dist: C,
      time: c(C),
      why: `You held or grew your distance last time. Add ${fmtNum(a)} mi at the same pace.`,
    };
  }
  return {
    dist: i.w,
    time: f,
    why: `Repeat your last distance, then add ${fmtNum(a)} mi once it feels easy.`,
  };
}

export const runMinutes = (t) =>
  t
    ? t.m > 0
      ? t.m
      : t.r > 0 && t.w > 0
        ? Math.round((t.w / t.r) * 60)
        : 0
    : 0;

export const fmtPace = (t) => {
  let s = Math.round(t * 60);
  let n = Math.floor(s / 3600);
  let a = Math.floor((s % 3600) / 60);
  let l = s % 60;
  return n ? `${n}:${pad2(a)}:${pad2(l)}` : `${a}:${pad2(l)}`;
};

export const parseRunTime = (t) => {
  let s = String(t || "").trim();
  if (!s) {
    return 0;
  }
  if (s.includes(":")) {
    let a = s.split(":").map(Number);
    return a.length > 3 || a.some((o) => isNaN(o) || o < 0)
      ? 0
      : (a.length === 3 ? a[0] * 3600 + a[1] * 60 + a[2] : a[0] * 60 + a[1]) /
          60;
  }
  let n = parseFloat(s);
  return n > 0 ? n : 0;
};

export const makeRunSet = (t, s) => ({
  r: +(t / (s / 60)).toFixed(3),
  w: t,
  m: s,
});

export function mergeRunGoals(t, s) {
  let n = {
    ...(t.runGoals || {}),
    ...s,
  };
  Object.keys(n).forEach((a) => {
    if (!(n[a] > 0)) {
      delete n[a];
    }
  });
  return n;
}

export function runsThisWeek(t, s) {
  let n = weekStartDay(t);
  let a = weekStartOf(s, n);
  let l = entriesFor(t.log, "Run").filter((o) => weekStartOf(o.date, n) === a);
  return {
    runs: l.length,
    miles: +l.reduce((o, u) => o + (u.sets[0] ? u.sets[0].w : 0), 0).toFixed(2),
  };
}

export const hitsTimeGoal = (t, s) =>
  !!(
    t &&
    t.tTime > 0 &&
    t.tDist > 0 &&
    s &&
    s.w >= t.tDist &&
    runMinutes(s) > 0 &&
    runMinutes(s) / s.w <= t.tTime / t.tDist + 1e-9
  );

export const hitsDistanceGoal = (t, s) =>
  !!(t && t.dist > 0 && s && s.w >= t.dist);

export const describeRunGoals = (t) => {
  t = t || {};
  let s = [];
  if (t.dist > 0) {
    s.push(`${fmtNum(t.dist)} mi`);
  }
  if (t.tTime > 0 && t.tDist > 0) {
    s.push(`${fmtNum(t.tDist)} mi in ${fmtPace(t.tTime)}`);
  }
  if (t.wRuns > 0) {
    s.push(`${fmtNum(t.wRuns)} ${t.wRuns === 1 ? "run" : "runs"} a week`);
  }
  if (t.wMiles > 0) {
    s.push(`${fmtNum(t.wMiles)} mi a week`);
  }
  return s.length ? "Goals: " + s.join(", ") : "No goals set";
};
