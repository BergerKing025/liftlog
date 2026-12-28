import { DEFAULT_WEEKLY_SET_GOALS, MUSCLES } from "../constants.js";
import { loadHealth, stepGoalOf } from "./health.js";
import {
  ACHIEVEMENTS,
  STEP_ACHIEVEMENTS,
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
import { computeMedals, firstDateAtLevel, firstDateWhen } from "./medals.js";
import { mostCommonWeight } from "./progression.js";
import { runMinutes } from "./runs.js";
import {
  vacationDays,
  weeklySetsByMuscle,
  weekStartDay,
  weekStartOf,
} from "./schedule.js";

const LEG_MUSCLES = ["Quads", "Hamstrings", "Glutes", "Calves"];

// First item at which a running total reaches the target.
function reachAt(items, target) {
  let sum = 0;
  let max = 0;
  let date = null;
  items.forEach(([d, v]) => {
    sum += v;
    if (sum > max) max = sum;
    if (!date && sum >= target) date = d;
  });
  return { total: sum, date };
}

// Every achievement, for looking one up by id.
export const ALL_ACHIEVEMENTS = [...ACHIEVEMENTS, ...STEP_ACHIEVEMENTS];

const stepsOf = (t) => {
  try {
    return (t.uid && loadHealth(t.uid).steps) || {};
  } catch {
    return {};
  }
};

// The steps pack counts once Apple Health steps have come in.
export const stepsPackOn = (t) => Object.keys(stepsOf(t)).length > 0;

// The achievements that count for this user (base set, plus steps pack).
export const achievementDefs = (t) =>
  stepsPackOn(t) ? ALL_ACHIEVEMENTS : ACHIEVEMENTS;

function stepAchievements(t, s, P) {
  let steps = stepsOf(t);
  let days = Object.keys(steps)
    .filter((d) => d <= s)
    .sort();
  let goal = stepGoalOf(t);
  let hits = days.filter((d) => steps[d] >= goal);
  let run = 0;
  let best = 0;
  let at = {};
  hits.forEach((d, i) => {
    run = i && daysBetween(hits[i - 1], d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    [3, 7, 30].forEach((n) => {
      if (run === n && !at[n]) at[n] = d;
    });
  });
  // Current streak, for progress on the ones not yet earned.
  let last = hits[hits.length - 1];
  let cur = last && daysBetween(last, s) <= 1 ? run : 0;
  let maxDay = Math.max(0, ...days.map((d) => steps[d]));
  let first = (n) => days.find((d) => steps[d] >= n) || null;
  let wk = weekStartDay(t);
  let weeks = {};
  let bigWeek = null;
  let bestWeek = 0;
  days.forEach((d) => {
    let k = weekStartOf(d, wk);
    weeks[k] = (weeks[k] || 0) + steps[d];
    bestWeek = Math.max(bestWeek, weeks[k]);
    if (!bigWeek && weeks[k] >= 70000) bigWeek = d;
  });
  let total = reachAt(
    days.map((d) => [d, steps[d]]),
    1000000,
  );
  let streak = (n) => Math.min(n, Math.max(cur, at[n] ? n : 0));
  return [
    P("step-up", hits.length ? 1 : 0, 1, hits[0]),
    P("three-day-stroll", streak(3), 3, at[3]),
    P("week-on-your-feet", streak(7), 7, at[7]),
    P("month-in-motion", streak(30), 30, at[30]),
    P("steady-strider", hits.length, 50, hits[49]),
    P("ten-thousand", maxDay, 10000, first(10000)),
    P("twenty-thousand", maxDay, 20000, first(20000)),
    P("big-week", bestWeek, 70000, bigWeek),
    P("million-steps", total.total, 1000000, total.date),
  ];
}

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
  let five = null;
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
    if (S === 5 && !five) {
      five = m;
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
  let isTimed = {};
  a.forEach((m) => {
    if (!(m.ex in isTimed))
      isTimed[m.ex] = getExerciseConfig(m.ex, t).mode === "time";
  });
  a.forEach((m) => {
    if (isTimed[m.ex]) return;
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
  // Weekly goal beaten by 2
  let over = null;
  let bestWeek = 0;
  r.forEach((m) => {
    bestWeek = Math.max(bestWeek, u[m].length);
    if (!over && u[m].length >= o + 2) over = u[m][o + 1];
  });
  // Secret dates
  let freshStart =
    l.find((m) => m.slice(5) >= "01-01" && m.slice(5) <= "01-07") || null;
  let closingStrong =
    l.find((m) => m.slice(5) >= "12-25" && m.slice(5) <= "12-31") || null;
  // Lifetime volume, sets and reps
  let vol = reachAt(
    z.map((m) => [m, F[m]]),
    0,
  ).total;
  let volAt = (n) =>
    reachAt(
      z.map((m) => [m, F[m]]),
      n,
    ).date;
  let byDate = [...a].sort((m, A) =>
    m.date < A.date ? -1 : m.date > A.date ? 1 : 0,
  );
  let setsByDay = {};
  let setItems = [];
  let repItems = [];
  byDate.forEach((m) => {
    let rs = realSets(m.sets || []);
    setsByDay[m.date] = (setsByDay[m.date] || 0) + rs.length;
    setItems.push([m.date, rs.length]);
    if (!isTimed[m.ex])
      repItems.push([m.date, rs.reduce((A, B) => A + B.r, 0)]);
  });
  let sets = reachAt(setItems, 1000);
  let reps = reachAt(repItems, 10000);
  let maxSetsDay = Math.max(0, ...Object.values(setsByDay));
  let longHaul =
    Object.keys(setsByDay)
      .sort()
      .find((m) => setsByDay[m] >= 30) || null;
  // Leg days and distinct exercises
  let legDays = [];
  let seenEx = new Set();
  let exDates = [];
  byDate.forEach((m) => {
    if (
      legDays[legDays.length - 1] !== m.date &&
      getExerciseConfig(m.ex, t).muscles.some((A) => LEG_MUSCLES.includes(A))
    )
      legDays.push(m.date);
    if (!seenEx.has(m.ex)) {
      seenEx.add(m.ex);
      exDates.push(m.date);
    }
  });
  // Every muscle at its weekly set goal (rolling 7 days)
  let goals = (t.settings && t.settings.goals) || DEFAULT_WEEKLY_SET_GOALS;
  let dialed = null;
  let bestAtGoal = 0;
  [...new Set(byDate.map((m) => m.date))].forEach((m) => {
    if (dialed) return;
    let w = weeklySetsByMuscle({ ...t, log: a }, m);
    let ok = MUSCLES.filter(
      (A) =>
        (w[A] || 0) >=
        ((goals[A] || DEFAULT_WEEKLY_SET_GOALS[A] || [0])[0] || 0),
    ).length;
    bestAtGoal = Math.max(bestAtGoal, ok);
    if (ok >= MUSCLES.length) dialed = m;
  });
  // Records in one workout
  let prDay = {};
  x.forEach((m) => {
    prDay[m] = (prDay[m] || 0) + 1;
  });
  let prBest = Math.max(0, ...Object.values(prDay));
  let prParty =
    Object.keys(prDay)
      .sort()
      .find((m) => prDay[m] >= 3) || null;
  // Medals
  let earned = I.filter((m) => m.level >= 1).length;
  let goldPlus = I.filter((m) => m.level >= 3).length;
  let silver = I.some((m) => m.level >= 2);
  // Deloads
  let deloads = [
    ...new Set(
      (t.workouts || [])
        .filter((m) => m.deload && m.date <= s)
        .map((m) => m.date),
    ),
  ].sort();
  // Weigh-ins on consecutive days
  let wDays = [...new Set(E)];
  let wRun = 0;
  let wBest = 0;
  let wWeek = null;
  wDays.forEach((m, A) => {
    wRun = A && daysBetween(wDays[A - 1], m) === 1 ? wRun + 1 : 1;
    wBest = Math.max(wBest, wRun);
    if (wRun >= 7 && !wWeek) wWeek = m;
  });
  // Runs
  let runs = n
    .filter((m) => m.ex === "Run" && m.sets && m.sets[0])
    .map((m) => ({ d: m.date, mi: m.sets[0].w, min: runMinutes(m.sets[0]) }))
    .sort((m, A) => (m.d < A.d ? -1 : m.d > A.d ? 1 : 0));
  let tenK = runs.find((m) => m.mi >= 6.2);
  let fast = runs.find((m) => m.mi >= 1 && m.min > 0 && m.min / m.mi <= 8);
  return [
    P("first-rep", l.length, 1, M(1)),
    P("getting-serious", l.length, 25, M(25)),
    P("iron-habit", l.length, 200, M(200)),
    P("five-alive", w, 5, five),
    P("overachiever", Math.min(bestWeek, o + 2), o + 2, over),
    P("half-year", k, 26, v[26]),
    P("full-year", k, 52, v[52]),
    P(
      "heavier-day",
      Math.round(H),
      40000,
      z.find((m) => F[m] >= 40000),
    ),
    P("quarter-million", Math.round(vol), 250000, volAt(250000)),
    P("million-pound", Math.round(vol), 1000000, volAt(1000000)),
    P("long-haul", maxSetsDay, 30, longHaul),
    P("set-machine", sets.total, 1000, sets.date),
    P("rep-counter", reps.total, 10000, reps.date),
    P("dialed-in", bestAtGoal, MUSCLES.length, dialed),
    P("never-skip", legDays.length, 25, legDays[24]),
    P("explorer", seenEx.size, 25, exDates[24]),
    P("personal-best", x.length, 1, x[0]),
    P("pr-party", prBest, 3, prParty),
    P("on-the-rise", x.length, 25, x[24]),
    P(
      "silver-lining",
      silver ? 1 : 0,
      1,
      silver ? firstDateAtLevel(t, 2) : null,
      silver,
    ),
    P(
      "medal-collector",
      earned,
      25,
      earned >= 25
        ? firstDateWhen(
            t,
            "n25",
            (m) => m.filter((i) => i.level > 0).length >= 25,
          )
        : null,
      earned >= 25,
    ),
    P(
      "gold-rush",
      goldPlus,
      10,
      goldPlus >= 10
        ? firstDateWhen(
            t,
            "g10",
            (m) => m.filter((i) => i.level >= 3).length >= 10,
          )
        : null,
      goldPlus >= 10,
    ),
    P("recharged", deloads.length, 5, deloads[4]),
    P("daily-weigh", wBest, 7, wWeek),
    P("scale-regular", E.length, 50, E[49]),
    P("first-steps", runs.length, 1, runs[0] && runs[0].d),
    P("cardio-regular", runs.length, 25, runs[24] && runs[24].d),
    P("ten-k", +be.toFixed(2), 6.2, tenK && tenK.d),
    P("speed-demon", 0, 1, fast && fast.d),
    P("warming-up", l.length, 10, M(10)),
    P("regular", l.length, 50, M(50)),
    P("centurion", l.length, 100, M(100)),
    P("on-a-roll", w, 3, b),
    P("goal-getter", Math.min(o, h ? o : y), o, h),
    P("four-week", k, 4, v[4]),
    P("season-ticket", k, 12, v[12]),
    P("welcome-back", 0, 1, L),
    P("fresh-start", 0, 1, freshStart),
    P("closing-strong", 0, 1, closingStrong),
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
    ...(stepsPackOn(t) ? stepAchievements(t, s, P) : []),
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
    ? `Achievement unlocked: ${ALL_ACHIEVEMENTS.find((s) => s.id === t[0].id).title} (+${ALL_ACHIEVEMENTS.find((s) => s.id === t[0].id).pts}).`
    : `${t.length} achievements unlocked: ${t.map((s) => ALL_ACHIEVEMENTS.find((n) => n.id === s.id).title).join(", ")}.`;
