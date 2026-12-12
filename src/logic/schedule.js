import { MUSCLES } from "../constants.js";
import {
  addDays,
  daysBetween,
  formatShortDate,
  parseDate,
  toISODate,
} from "../lib/format.js";
import { getExerciseConfig, realSets } from "./exercises.js";

export function weeklySetsByMuscle(t, s) {
  let n = addDays(s, -6);
  let a = {};
  MUSCLES.forEach((l) => {
    a[l] = 0;
  });
  t.log.forEach((l) => {
    if (l.date < n || l.date > s) {
      return;
    }
    let o = realSets(l.sets).length;
    getExerciseConfig(l.ex, t).muscles.forEach((u, i) => {
      a[u] = (a[u] || 0) + (i === 0 ? o : o / 2);
    });
  });
  return a;
}

// The logged exercises behind one muscle's count in weeklySetsByMuscle,
// newest first: primary muscle counts each set, others count half.
export function muscleSetSources(t, muscle, s) {
  let n = addDays(s, -6);
  let out = [];
  let dayOf = {};
  (t.workouts || []).forEach((w) => {
    if (w.date >= n && w.day) dayOf[w.date] = w.day;
  });
  t.log.forEach((l) => {
    if (l.date < n || l.date > s) return;
    let i = getExerciseConfig(l.ex, t).muscles.indexOf(muscle);
    if (i < 0) return;
    let sets = realSets(l.sets).length;
    if (!sets) return;
    out.push({
      id: l.id,
      date: l.date,
      ex: l.ex,
      routine: l.rt || dayOf[l.date] || (l.ex === "Run" ? "Run" : ""),
      sets,
      primary: i === 0,
      credit: i === 0 ? sets : sets / 2,
    });
  });
  return out.sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : a.ex < b.ex ? -1 : 1,
  );
}

export const weekStartOf = (t, s) => {
  let n = parseDate(t);
  n.setDate(n.getDate() - ((n.getDay() - s + 7) % 7));
  return toISODate(n);
};

export const weekStartDay = (t) =>
  t.settings && t.settings.weekStart === 1 ? 1 : 0;

export function weeklyWorkoutCounts(t, s, n = 8) {
  let a = new Set(t.log.filter((u) => u.ex !== "Run").map((u) => u.date));
  let l = weekStartOf(s, weekStartDay(t));
  let o = [];
  for (let u = n - 1; u >= 0; u--) {
    let i = addDays(l, -7 * u);
    let r = 0;
    for (let f = 0; f < 7; f++) {
      if (a.has(addDays(i, f))) {
        r++;
      }
    }
    o.push({
      week: formatShortDate(i),
      sessions: r,
    });
  }
  return o;
}

export function activityByDate(t) {
  let s = {};
  t.log.forEach((n) => {
    let a =
      s[n.date] ||
      (s[n.date] = {
        lift: 0,
        run: 0,
      });
    if (n.ex === "Run") {
      a.run++;
    } else {
      a.lift++;
    }
  });
  return s;
}

const MAX_VACATION_DAYS = 400;

export function vacationDays(t) {
  let s = new Set();
  (t.vacations || []).forEach((n) => {
    if (!n || !n.start || !n.end || n.end < n.start) {
      return;
    }
    let a = n.start;
    let l = 0;
    for (; a <= n.end && l++ < MAX_VACATION_DAYS;) {
      s.add(a);
      a = addDays(a, 1);
    }
  });
  return s;
}

export const isValidVacation = (t) =>
  !!(t && t.start && t.end && t.end >= t.start);

const lastVacationEnd = (t, s) => {
  let n = null;
  (t.vacations || []).forEach((a) => {
    if (isValidVacation(a) && a.start <= s) {
      let l = a.end < s ? a.end : s;
      if (!n || l > n) {
        n = l;
      }
    }
  });
  return n;
};

export const activeVacation = (t, s) =>
  (t.vacations || []).find(
    (n) => isValidVacation(n) && n.start <= s && s <= n.end,
  ) || null;

function deloadDates(t, s) {
  let n = [];
  (t.workouts || []).forEach((a) => {
    if (a && a.deload && a.date && (s == null || a.day === s)) {
      n.push(a.date);
    }
  });
  (t.log || []).forEach((a) => {
    if (a && a.dl === true && a.date && (s == null || a.rt === s)) {
      n.push(a.date);
    }
  });
  return n.sort();
}

function firstRoutineDate(t, s) {
  let n = [];
  (t.workouts || []).forEach((a) => {
    if (a && a.day === s && a.date) {
      n.push(a.date);
    }
  });
  (t.log || []).forEach((a) => {
    if (a && a.rt === s && a.date) {
      n.push(a.date);
    }
  });
  return n.sort()[0] || null;
}

export function deloadAnchor(t, s, n) {
  let a = deloadDates(t, s);
  let l = a.length ? a[a.length - 1] : null;
  let o = new Set(deloadDates(t, null));
  let u = t.lastDeload && !o.has(t.lastDeload) ? t.lastDeload : null;
  let i = (t.startedAt || {})[s] || null;
  let r = null;
  let f = "start";
  [
    [l, "deload"],
    [u, "start"],
    [i, "start"],
  ].forEach(([c, p]) => {
    if (c && (!r || c > r)) {
      r = c;
      f = p;
    }
  });
  if (!r) {
    r = firstRoutineDate(t, s);
  }
  let h = lastVacationEnd(t, n);
  if (h && (!r || h > r)) {
    r = h;
    f = "vacation";
  }
  return r
    ? {
        date: r,
        source: f,
      }
    : null;
}

const deloadAnchorDate = (t, s, n) => {
  let a = deloadAnchor(t, s, n);
  return a ? a.date : null;
};

export const weeksSinceDeload = (t, s, n) => {
  let a = deloadAnchorDate(t, s, n);
  return a ? Math.max(0, Math.floor(daysBetween(a, n) / 7)) : 0;
};

export function weeklyStreaks(t, s, n) {
  let a = activityByDate(t);
  let l = vacationDays(t);
  let o = weekStartDay(t);
  let u = {};
  Object.keys(a).forEach((k) => {
    let v = weekStartOf(k, o);
    u[v] = (u[v] || 0) + 1;
  });
  let i = weekStartOf(n, o);
  let r = (k) => {
    for (let v = 0; v < 7; v++) {
      if (l.has(addDays(k, v))) {
        return true;
      }
    }
    return false;
  };
  let f = (k) => ((u[k] || 0) >= s ? "hit" : r(k) ? "skip" : "miss");
  let h = f(i) === "hit" ? 1 : 0;
  for (let k = addDays(i, -7), v = 0; v < 600; k = addDays(k, -7), v++) {
    let N = f(k);
    if (N === "hit") {
      h++;
    } else if (N === "miss") {
      break;
    }
  }
  let c = 0;
  let p = 0;
  let C = Object.keys(u).sort();
  if (C.length) {
    for (let k = C[0]; k <= i; k = addDays(k, 7)) {
      let v = f(k);
      if (v === "hit") {
        p++;
        if (p > c) {
          c = p;
        }
      } else if (v === "miss" && k !== i) {
        p = 0;
      }
    }
  }
  return {
    cur: h,
    best: c,
    thisCount: u[i] || 0,
  };
}
