import { addDays, daysBetween } from "../lib/format.js";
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

export function monthlyWeightChange(t) {
  if (t.length < 2) {
    return null;
  }
  let s = t[t.length - 1];
  let n = addDays(s.date, -28);
  let a = null;
  for (let l = t.length - 2; l >= 0; l--) {
    if (t[l].date <= n) {
      a = t[l];
      break;
    }
  }
  return !a && ((a = t[0]), daysBetween(a.date, s.date) < 14)
    ? null
    : {
        delta: +(s.trend - a.trend).toFixed(1),
        days: daysBetween(a.date, s.date),
      };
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

export function strengthDirection(t, s) {
  let n = addDays(s, -28);
  let a = addDays(s, -56);
  let l = 0;
  let o = 0;
  let u = 0;
  [...new Set(t.log.map((i) => i.ex))]
    .filter((i) => i !== "Run" && getExerciseConfig(i, t).mode !== "time")
    .forEach((i) => {
      let r = entriesFor(t.log, i);
      let f = r.filter((C) => C.date > n).map(avgWeight);
      let h = r.filter((C) => C.date > a && C.date <= n).map(avgWeight);
      if (!f.length || !h.length) {
        return;
      }
      let c = Math.max(...f);
      let p = Math.max(...h);
      if (c > p + 0.01) {
        l++;
      } else if (c < p - 0.01) {
        u++;
      } else {
        o++;
      }
    });
  return {
    up: l,
    flat: o,
    down: u,
    total: l + o + u,
  };
}

export function weightInsight(t, s, n) {
  if (!t || !s.total) {
    return "";
  }
  let a = Math.max(1, n * 0.01);
  let l = t.delta > a ? "up" : t.delta < -a ? "down" : "flat";
  let o = s.up > s.down;
  return {
    flat: o
      ? "Weight is steady while your lifts rise. That's the lean-gain pattern."
      : "Weight is steady and your lifts are holding.",
    up: o
      ? "Weight and lifts are both rising. Keep an eye on the trend if you want to stay lean."
      : "Weight is creeping up while your lifts aren't.",
    down: o
      ? "Weight is down while your lifts are up. Leaner and stronger."
      : "Weight and lifts are both dipping.",
  }[l];
}
