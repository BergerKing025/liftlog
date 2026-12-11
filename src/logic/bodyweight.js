import { addDays, daysBetween, nowISO } from "../lib/format.js";
import { newId } from "./state.js";
import { entriesFor, getExerciseConfig } from "./exercises.js";
import { avgWeight } from "./progression.js";

export function weightTrend(t) {
  let s = [...t].sort((n, a) =>
    n.date < a.date ? -1 : n.date > a.date ? 1 : 0,
  );
  return s.map((n) => {
    let a = addDays(n.date, -6);
    let l = s.filter((o) => o.date >= a && o.date <= n.date);
    return {
      id: n.id,
      date: n.date,
      w: n.w,
      trend: +(l.reduce((o, u) => o + u.w, 0) / l.length).toFixed(1),
    };
  });
}

export function weightChangeOver(t, s) {
  if (t.length < 2) {
    return null;
  }
  let n = t[t.length - 1];
  let a = t[0];
  let l = s == null ? a.date : addDays(n.date, -s);
  let o = null;
  for (let i of t) {
    if (i.date <= l) {
      o = i;
    } else {
      break;
    }
  }
  let u = !o;
  if (!o) {
    o = a;
  }
  return o === n
    ? null
    : {
        delta: +(n.trend - o.trend).toFixed(1),
        from: o.trend,
        to: n.trend,
        since: o.date,
        days: daysBetween(o.date, n.date),
        partial: u,
      };
}

// Body mass index from pounds and total inches, to one decimal.
export function bmi(lb, inches) {
  if (!(lb > 0) || !(inches > 0)) return null;
  return Math.round(((703 * lb) / (inches * inches)) * 10) / 10;
}

// Save a weigh-in, replacing any other one on the same day.
export function addWeighIn(X, date, w) {
  return {
    ...X,
    weights: [
      ...(X.weights || []).filter((ee) => ee.date !== date),
      { id: newId(), date, w: +(+w).toFixed(1), mt: nowISO() },
    ],
    deleted: [
      ...(X.deleted || []),
      ...(X.weights || [])
        .filter((ee) => ee.date === date)
        .map((ee) => ({ id: ee.id, at: nowISO() })),
    ],
  };
}
