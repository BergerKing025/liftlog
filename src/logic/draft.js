import { applyWorkout } from "./kaiju.js";
import { workoutCoins } from "./coins.js";
import { DEFAULT_ROTATION, MEDAL_TIERS } from "../constants.js";
import { ALL_ACHIEVEMENTS } from "./achievements.js";
import { nowISO, today } from "../lib/format.js";
import { checkAchievements } from "./achievements.js";
import {
  entriesFor,
  getExerciseConfig,
  historyForRoutine,
  withoutDeloads,
} from "./exercises.js";
import { computeBaselines, computeMedals } from "./medals.js";
import { suggestFor, suggestWeighted } from "./progression.js";
import { personalBest } from "./records.js";
import { newId } from "./state.js";

const activeRotation = (t) =>
  (t.rotation || DEFAULT_ROTATION).filter((s) => t.plan[s]);

export function routineChoices(t, s) {
  let n = activeRotation(t);
  let a = n.length ? n : Object.keys(t.plan);
  return Object.keys(t.plan).filter((l) => a.includes(l) || l === s);
}

export function nextRoutine(t) {
  let s = activeRotation(t);
  if (!s.length) {
    return Object.keys(t.plan)[0];
  }
  let n = s.indexOf(t.lastDay);
  return s[(n + 1) % s.length];
}

export function buildDraftItem(t, s, n, a, l) {
  let o = getExerciseConfig(s, t, l);
  let u = historyForRoutine(t, s, l);
  let i = withoutDeloads(t, u);
  let r = suggestWeighted(o, i, a, {
    maxDumbbell: t.settings.maxDumbbell,
    dumbbells:
      t.settings.dumbbells && t.settings.dumbbells.length
        ? t.settings.dumbbells
        : null,
    deload: n,
    lastDate: u.length ? u[u.length - 1].date : null,
    likeEntries: o.like
      ? withoutDeloads(
          t,
          entriesFor(t.log, (t.renames || {})[o.like] || o.like),
        )
      : null,
    seedFrom: i.length ? null : withoutDeloads(t, entriesFor(t.log, s)),
  });
  return {
    name: s,
    sug: r,
    note: o.note || "",
    sets: r.reps.map(() => ({
      r: "",
      w: r.weight == null ? "" : String(r.weight),
      done: false,
    })),
  };
}

export function buildDraft(t, s, n, a) {
  return {
    v: 2,
    day: s,
    deload: n,
    date: a,
    items: (t.plan[s] || []).map((l) => buildDraftItem(t, l, n, a, s)),
  };
}

export const draftHasProgress = (t) =>
  !!t && t.items.some((s) => s.sets.some((n) => n.done));

export function ensureDraft(t) {
  if (draftHasProgress(t.draft)) {
    return t;
  }
  let s = today();
  let draft = buildDraft(
    t,
    t.draft ? t.draft.day : nextRoutine(t),
    t.draft ? t.draft.deload : false,
    s,
  );
  // A run added to today's workout stays in it.
  if (t.draft && t.draft.run && t.draft.date === s) draft.run = true;
  return { ...t, draft };
}

export function finishWorkout(t) {
  let s = t.draft;
  let n = today();
  let a = [];
  if (
    (s.items.forEach((k, v) => {
      let N = k.sets
        .filter((S) => S.done)
        .map((S) => ({
          r: parseFloat(S.r),
          w: parseFloat(S.w),
        }))
        .filter((S) => S.r > 0 && !isNaN(S.w));
      if (N.length) {
        a.push({
          id: newId(v),
          date: n,
          ex: k.name,
          sets: N,
          mt: nowISO(),
          rt: s.day,
          ...(s.deload
            ? {
                dl: true,
              }
            : {}),
        });
      }
    }),
    !a.length)
  ) {
    return null;
  }
  let l = computeMedals(t);
  let o = {
    ...t,
    log: [...t.log, ...a],
    workouts: [
      ...(t.workouts || []),
      {
        date: n,
        day: s.day,
        deload: s.deload,
      },
    ],
    lastDay: (t.rotation || DEFAULT_ROTATION).includes(s.day)
      ? s.day
      : t.lastDay,
  };
  o.baselines = computeBaselines(o);
  let u = computeMedals(o);
  let i = checkAchievements(o, n);
  o.achSeen = i.state.achSeen;
  let r = i.newly.map((k) => {
    let v = ALL_ACHIEVEMENTS.find((N) => N.id === k.id);
    return {
      id: k.id,
      title: v.title,
      pts: v.pts,
    };
  });
  let f = Object.fromEntries(l.map((k) => [k.key, k.level]));
  let h = u
    .filter((k) => k.level > (f[k.key] || 0))
    .map((k) => ({
      name: k.name,
      label: k.label,
      tier: MEDAL_TIERS[k.level - 1],
      from: f[k.key] || 0,
      level: k.level,
    }));
  let c = a.map((k) => {
    let v = suggestFor(o, k.ex, s.day, n);
    return {
      name: k.ex,
      kind: v.kind,
      weight: v.weight,
      reps: v.reps,
      timed: !!v.timed,
      repsOnly: !!v.repsOnly,
      target: v.target,
    };
  });
  o.draft = buildDraft(o, nextRoutine(o), false, n);
  let p = a.reduce((k, v) => k + v.sets.reduce((N, S) => N + S.r * S.w, 0), 0);
  let C = s.deload
    ? []
    : a
        .map((k) => {
          let v = personalBest(
            entriesFor(t.log, k.ex),
            k,
            getExerciseConfig(k.ex, t).mode === "time",
          );
          return v
            ? {
                name: k.ex,
                ...v,
              }
            : null;
        })
        .filter(Boolean);
  let kj = applyWorkout(o, {
    entries: a,
    prs: C,
    finishedPlan: s.items.every(
      (k) => k.sets.length && k.sets.every((S) => S.done),
    ),
    date: n,
    day: s.day,
    unlockedAch: o.achSeen || {},
  });
  o = kj.state;
  let wc = workoutCoins({ sets: kj.result.sets, ach: r, unlocks: h });
  return {
    state: o,
    summary: {
      kaiju: { ...kj.result, coins: wc.total },
      prs: C,
      day: s.day,
      count: a.length,
      sets: a.reduce((k, v) => k + v.sets.length, 0),
      vol: p,
      unlocks: h,
      ach: r,
      coins: wc,
      next: c,
    },
  };
}

// Freeze or unfreeze an exercise's weight. If today's workout includes it
// and no set is checked off yet, rebuild that card so it uses the new rule.
export function toggleFreeze(state, name) {
  let frozen = { ...(state.frozen || {}) };
  if (frozen[name]) delete frozen[name];
  else frozen[name] = true;
  let next = { ...state, frozen };
  let d = next.draft;
  if (d && d.items) {
    next.draft = {
      ...d,
      items: d.items.map((it) =>
        it.name === name && !it.sets.some((x) => x.done)
          ? buildDraftItem(next, name, d.deload, today(), d.day)
          : it,
      ),
    };
  }
  return next;
}
