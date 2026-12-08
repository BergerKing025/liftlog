import { MUSCLES } from "../constants.js";
import {
  ACHIEVEMENTS,
  BIG_DAY_LB,
  PR_COUNT_GOAL,
} from "../data/achievements.js";
import { addDays, daysBetween, parseDate } from "../lib/format.js";
import {
  entriesFor,
  getExerciseConfig,
  realSets,
  withoutDeloads,
} from "./exercises.js";
import { computeMedals, firstDateAtLevel } from "./medals.js";
import { mostCommonWeight } from "./progression.js";
import { vacationDays, weekStartDay, weekStartOf } from "./schedule.js";

export function computeAchievements(t, s) {
  let n = t.log.filter((m) => m.date <= s);
  let a = n.filter((m) => m.ex !== "Run");
  let l = [...new Set(n.map((m) => m.date))].sort();
  let o = Math.max(1, (t.settings && t.settings.weeklyGoal) || 3);
  let u = {};
  let i = weekStartDay(t);
  l.forEach((m) => {
    let A = weekStartOf(m, i);
    (u[A] = u[A] || []).push(m);
  });
  let r = Object.keys(u).sort();
  let f = {};
  r.forEach((m) => {
    if (u[m].length >= o) {
      f[m] = u[m][o - 1];
    }
  });
  let h = r.map((m) => f[m]).filter(Boolean)[0] || null;
  let c = vacationDays(t);
  let p = (m) => {
    for (let A = 0; A < 7; A++) {
      if (c.has(addDays(m, A))) {
        return true;
      }
    }
    return false;
  };
  let C = 0;
  let k = 0;
  let v = {};
  if (r.length) {
    for (let m = r[0]; m <= weekStartOf(s, i); m = addDays(m, 7)) {
      if (f[m]) {
        C++;
        if (C > k) {
          k = C;
        }
        if (!v[C]) {
          v[C] = f[m];
        }
      } else if (!p(m)) {
        C = 0;
      }
    }
  }
  let N = (m, A) => {
    let B = 0;
    for (let V = addDays(m, 1); V < A; V = addDays(V, 1)) {
      if (c.has(V)) {
        B++;
      }
    }
    return B;
  };
  let S = 0;
  let w = 0;
  let b = null;
  let L = null;
  l.forEach((m, A) => {
    let B = A ? daysBetween(l[A - 1], m) - N(l[A - 1], m) : 0;
    S = A && B === 1 ? S + 1 : 1;
    if (S > w) {
      w = S;
    }
    if (S === 3 && !b) {
      b = m;
    }
    if (A && !L && B >= 14) {
      L = m;
    }
  });
  let U = null;
  l.forEach((m) => {
    if (!U && parseDate(m).getDay() === 6 && l.includes(addDays(m, 1))) {
      U = addDays(m, 1);
    }
  });
  let F = {};
  a.forEach((m) => {
    F[m.date] =
      (F[m.date] || 0) +
      (m.sets || []).reduce(
        (A, B) => A + (B.r > 0 && B.w > 0 ? B.r * B.w : 0),
        0,
      );
  });
  let z = Object.keys(F).sort();
  let H = Math.max(0, ...z.map((m) => F[m]));
  let W = z.find((m) => F[m] >= BIG_DAY_LB) || null;
  let $ = {};
  let d = 0;
  let D = null;
  [...a]
    .sort((m, A) => (m.date < A.date ? -1 : m.date > A.date ? 1 : 0))
    .forEach((m) => {
      let A = weekStartOf(m.date, i);
      let B = $[A] || ($[A] = new Set());
      getExerciseConfig(m.ex, t).muscles.forEach((V) => B.add(V));
      if (B.size > d) {
        d = B.size;
      }
      if (B.size >= MUSCLES.length && !D) {
        D = m.date;
      }
    });
  let x = [];
  [...new Set(a.map((m) => m.ex))]
    .filter((m) => getExerciseConfig(m, t).mode !== "time")
    .forEach((m) => {
      let A = 0;
      withoutDeloads(t, entriesFor(n, m)).forEach((B) => {
        let V = mostCommonWeight(realSets(B.sets));
        if (V > 0) {
          if (A > 0 && V > A) {
            x.push(B.date);
          }
          if (V > A) {
            A = V;
          }
        }
      });
    });
  x.sort();
  let T =
    (t.workouts || [])
      .filter((m) => m.deload && m.date <= s)
      .map((m) => m.date)
      .sort()[0] || null;
  let E = (t.weights || [])
    .filter((m) => m.date <= s)
    .map((m) => m.date)
    .sort();
  let I = computeMedals(t);
  let Z = I.some((m) => m.level >= 3);
  let ae = I.some((m) => m.level >= 4);
  let Q = n
    .filter((m) => m.ex === "Run" && m.sets && m.sets[0])
    .map((m) => ({
      d: m.date,
      mi: m.sets[0].w,
    }))
    .sort((m, A) => (m.d < A.d ? -1 : m.d > A.d ? 1 : 0));
  let de = Q.find((m) => m.mi >= 3.1);
  let be = Math.max(0, ...Q.map((m) => m.mi));
  let j = {};
  let X = 0;
  let ee = null;
  let te = 0;
  let me = null;
  Q.forEach((m) => {
    let A = m.d.slice(0, 7);
    j[A] = (j[A] || 0) + m.mi;
    if (j[A] > X) {
      X = j[A];
    }
    if (j[A] >= 26.22 && !ee) {
      ee = m.d;
    }
    te += m.mi;
    if (te >= 100 && !me) {
      me = m.d;
    }
  });
  let M = (m) => (l.length >= m ? l[m - 1] : null);
  let P = (m, A, B, V, le) => ({
    id: m,
    cur: A,
    target: B,
    date: V || null,
    unlocked: le !== void 0 ? le : !!V,
  });
  let y = (u[weekStartOf(s, i)] || []).length;
  return [
    P("first-rep", l.length, 1, M(1)),
    P("warming-up", l.length, 10, M(10)),
    P("regular", l.length, 50, M(50)),
    P("centurion", l.length, 100, M(100)),
    P("on-a-roll", w, 3, b),
    P("goal-getter", Math.min(o, h ? o : y), o, h),
    P("four-week", k, 4, v[4]),
    P("season-ticket", k, 12, v[12]),
    P("welcome-back", 0, 1, L),
    P("weekend-warrior", 0, 1, U),
    P("heavy-day", Math.round(H), BIG_DAY_LB, W),
    P("well-rounded", d, MUSCLES.length, D),
    P("record-breaker", x.length, PR_COUNT_GOAL, x[PR_COUNT_GOAL - 1]),
    P("smart-training", 0, 1, T),
    P("weigh-in-habit", E.length, 10, E[9]),
    P("podium", Z ? 1 : 0, 1, Z ? firstDateAtLevel(t, 3) : null, Z),
    P("platinum-club", ae ? 1 : 0, 1, ae ? firstDateAtLevel(t, 4) : null, ae),
    P("official-5k", +be.toFixed(2), 3.1, de && de.d),
    P("marathon-runner", +X.toFixed(2), 26.22, ee),
    P("road-warrior", +te.toFixed(2), 100, me),
  ];
}

export function checkAchievements(t, s) {
  try {
    let n = computeAchievements(t, s);
    let a = t.achSeen || {};
    let l = {};
    n.forEach((r) => {
      if (r.unlocked) {
        l[r.id] = r;
      }
    });
    let o = n.filter((r) => r.unlocked && !a[r.id]);
    let u = Object.keys(a).filter((r) => !l[r]);
    if (!o.length && !u.length) {
      return {
        state: t,
        newly: [],
        revoked: [],
      };
    }
    let i = {
      ...a,
    };
    u.forEach((r) => {
      delete i[r];
    });
    o.forEach((r) => {
      i[r.id] = r.date || s;
    });
    return {
      state: {
        ...t,
        achSeen: i,
      },
      newly: o,
      revoked: u,
    };
  } catch {
    return {
      state: t,
      newly: [],
      revoked: [],
    };
  }
}

export const achievementToast = (t) =>
  t.length === 1
    ? `Achievement unlocked: ${ACHIEVEMENTS.find((s) => s.id === t[0].id).title} (+${ACHIEVEMENTS.find((s) => s.id === t[0].id).pts}).`
    : `${t.length} achievements unlocked: ${t.map((s) => ACHIEVEMENTS.find((n) => n.id === s.id).title).join(", ")}.`;
