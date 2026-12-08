import { daysBetween, fmtDuration, fmtNum, roundTo } from "../lib/format.js";
import {
  getExerciseConfig,
  historyForRoutine,
  realSets,
  withoutDeloads,
} from "./exercises.js";

export function suggestFor(t, s, n, a, l = {}) {
  let o = historyForRoutine(t, s, n);
  return suggestWeighted(getExerciseConfig(s, t, n), withoutDeloads(t, o), a, {
    maxDumbbell: t.settings.maxDumbbell,
    lastDate: o.length ? o[o.length - 1].date : null,
    ...l,
  });
}

export function mostCommonWeight(t) {
  let s = realSets(t);
  if (!s.length) {
    return 0;
  }
  let n = {};
  s.forEach((l) => {
    n[l.w] = (n[l.w] || 0) + 1;
  });
  let a = null;
  Object.keys(n).forEach((l) => {
    let o = +l;
    if (a === null || n[l] > n[a] || (n[l] === n[a] && o > a)) {
      a = o;
    }
  });
  return +a;
}

export const totalReps = (t) => realSets(t.sets).reduce((s, n) => s + n.r, 0);

const backOffWeight = (t, s, n) => {
  let a = roundTo(t * s, n);
  if (a >= t) {
    a = t - n;
  }
  return Math.max(a, n);
};

export const avgReps = (t) => {
  let s = realSets(t.sets);
  return s.length ? s.reduce((n, a) => n + a.r, 0) / s.length : 0;
};

export const avgWeight = (t) => {
  let s = realSets(t.sets);
  return s.length ? +(s.reduce((n, a) => n + a.w, 0) / s.length).toFixed(1) : 0;
};

const LOW_REP_THRESHOLD = 7;

const STALL_SESSIONS = 4;

const STALL_MIN_DAYS = 14;

function repGoalProgress(t, s) {
  let n = t.goal;
  let a = n;
  s.forEach((l) => {
    n = Math.max(n, t.goal);
    a = n;
    let o = realSets(l.sets);
    if (o.length >= t.sets && o.every((u) => u.r >= n)) {
      n += t.inc;
    }
  });
  return {
    before: a,
    next: n,
  };
}

function suggestTimed(t, s, n, a = {}) {
  let { sets, goal, inc } = t;
  let i = 5;
  let r = (w, b = sets) => Array(b).fill(w);
  if (!s.length) {
    return {
      kind: "new",
      timed: true,
      weight: 0,
      target: goal,
      reps: r(goal),
      why: "",
      last: null,
    };
  }
  let f = s[s.length - 1];
  let h = realSets(f.sets);
  let { before, next } = repGoalProgress(t, s);
  let C = h.length >= sets && h.every((w) => w.r >= before);
  let k = daysBetween(
    a.lastDate && a.lastDate > f.date ? a.lastDate : f.date,
    n,
  );
  let v = {
    date: f.date,
    reps: h.map((w) => w.r),
    weight: 0,
    sets: h,
    timed: true,
  };
  let N = null;
  if (k >= 14) {
    let w = k >= 28 ? 0.85 : 0.92;
    let b = roundTo(before * w, inc);
    if (b >= before && k >= 28) {
      b = before - inc;
    }
    if (b < before) {
      N = {
        kind: "ease",
        target: Math.max(i, b),
      };
    }
  }
  if (!N) {
    N = C
      ? {
          kind: t.frozen ? "frozen" : "up",
          target: t.frozen ? before : next,
        }
      : {
          kind: "hold",
          target: before,
        };
  }
  let S = {
    kind: N.kind,
    timed: true,
    weight: 0,
    target: N.target,
    reps: r(N.target),
    why: "",
    last: v,
  };
  if (a.deload) {
    let w = Math.max(
      i,
      Math.round((N.kind === "up" ? before : N.target) * 0.9),
    );
    S = {
      kind: "deload",
      timed: true,
      weight: 0,
      target: w,
      reps: r(w, Math.max(2, sets - 1)),
      why: "Deload week: about 10% shorter and one fewer set. End each set with plenty left in the tank.",
      last: v,
    };
  }
  return S;
}

export function suggestWeighted(t, s, n, a = {}) {
  if (t.mode === "time") {
    return suggestTimed(t, s, n, a);
  }
  let l = a.maxDumbbell == null ? 9999 : a.maxDumbbell;
  let { inc, sets, goal } = t;
  let r = /Dumbbell/.test(t.type);
  let f = () => Array(sets).fill(goal);
  if (!s.length) {
    let H = t.start == null ? null : t.start;
    let W = "";
    if (
      a.seedFrom &&
      a.seedFrom.length &&
      mostCommonWeight(a.seedFrom[a.seedFrom.length - 1].sets)
    ) {
      H = mostCommonWeight(a.seedFrom[a.seedFrom.length - 1].sets);
    } else if (t.like && a.likeEntries && a.likeEntries.length) {
      let $ = mostCommonWeight(a.likeEntries[a.likeEntries.length - 1].sets);
      if ($) {
        H = Math.max(inc, roundTo($ * (t.likeFactor || 0.8), inc));
        W = `New exercise. Starting from your ${t.like} weight of ${fmtNum($)}. Adjust after the first set.`;
      }
    }
    return {
      kind: "new",
      weight: H,
      reps: f(),
      why: W,
      last: null,
    };
  }
  let h = s[s.length - 1];
  let c = realSets(h.sets);
  let p = mostCommonWeight(c);
  let C = c.filter((H) => H.w === p);
  let k = {
    date: h.date,
    reps: c.map((H) => H.r),
    weight: p,
    sets: c,
  };
  let v = daysBetween(
    a.lastDate && a.lastDate > h.date ? a.lastDate : h.date,
    n,
  );
  let N = C.length >= sets && C.every((H) => H.r >= goal);
  let S = s.length > 1 ? s[s.length - 2] : null;
  let w = S ? mostCommonWeight(S.sets) : null;
  let b = [];
  for (let H = s.length - 1; H >= 0 && mostCommonWeight(s[H].sets) === p; H--) {
    b.unshift(s[H]);
  }
  let L = (H) => Math.max(0, ...realSets(H.sets).map((W) => W.r));
  let U = false;
  if (b.length > STALL_SESSIONS) {
    let H = b.slice(0, -STALL_SESSIONS);
    let W = b.slice(-STALL_SESSIONS);
    let $ = Math.max(...H.map(totalReps));
    let d = Math.max(...H.map(L));
    U =
      W.every((D) => totalReps(D) <= $ && L(D) <= d) &&
      daysBetween(W[0].date, W[W.length - 1].date) >= STALL_MIN_DAYS;
  }
  let F;
  let z = null;
  if (v >= 14) {
    let H = v >= 28 ? 0.85 : 0.92;
    let W = roundTo(p * H, inc);
    if (W >= p && v >= 28) {
      W = p - inc;
    }
    if (W < p) {
      z = Math.max(inc, W);
    }
  }
  if (z !== null) {
    F = {
      kind: "ease",
      weight: z,
      reps: f(),
      why: "",
    };
  } else if (
    S &&
    w === p &&
    avgReps(h) < LOW_REP_THRESHOLD &&
    avgReps(S) < LOW_REP_THRESHOLD &&
    totalReps(h) <= totalReps(S)
  ) {
    let H = backOffWeight(p, 0.9, inc);
    F = {
      kind: "down",
      weight: H,
      reps: f(),
      why: `Two sessions in a row averaging under ${LOW_REP_THRESHOLD} reps at ${fmtNum(p)}, with no improvement. Drop to ${fmtNum(H)}, get solid reps, and build back to ${goal} on every set.`,
    };
  } else if (N) {
    if (r && p + inc > l) {
      F = {
        kind: "maxdb",
        weight: p,
        reps: f(),
        why: "",
      };
    } else {
      F = {
        kind: "up",
        weight: p + inc,
        reps: f(),
        why: "",
      };
    }
  } else if (U) {
    F = {
      kind: "stall",
      weight: p,
      reps: f(),
      why: "",
    };
  } else {
    F = {
      kind: "hold",
      weight: p,
      reps: f(),
      why: "",
    };
  }
  if (
    (t.frozen &&
      (F.kind === "up" ||
        F.kind === "maxdb" ||
        F.kind === "stall" ||
        F.kind === "hold") &&
      (F = {
        kind: "frozen",
        weight: p,
        reps: f(),
        why: "",
      }),
    (F.last = k),
    a.deload)
  ) {
    let H = F.weight > p ? p : F.weight;
    F = {
      kind: "deload",
      weight: backOffWeight(H, 0.9, inc),
      reps: Array(Math.max(2, sets - 1)).fill(Math.max(8, goal - 2)),
      why: "Deload week: about 10% lighter and one fewer set. Stop each set with 3 or more reps left in the tank.",
      last: k,
    };
  }
  return F;
}

export const describeNext = (t) =>
  t.timed
    ? `${fmtDuration(t.target)} per set, ${t.kind === "up" ? "time goes up" : t.kind === "frozen" ? "target frozen" : t.kind === "ease" ? "ease back in" : t.kind === "deload" ? "lighter week" : "build time"}`
    : `${t.weight == null ? "pick a weight" : fmtNum(t.weight) + " lb"}, ${t.kind === "up" ? "weight goes up" : t.kind === "down" ? "backing off" : t.kind === "maxdb" ? "add reps" : t.kind === "stall" ? "break the plateau" : t.kind === "frozen" ? "weight frozen" : "build reps"}`;
