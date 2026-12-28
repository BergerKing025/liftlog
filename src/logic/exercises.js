import { DEFAULT_EXERCISE, EXERCISE_LIBRARY } from "../data/exercises.js";
import { fmtHoldTimes, fmtNum, nowISO } from "../lib/format.js";

export const getExerciseConfig = (t, s, n) => ({
  ...DEFAULT_EXERCISE,
  ...(EXERCISE_LIBRARY[t] || {}),
  ...((s.custom || {})[t] || {}),
  ...((s.overrides || {})[t] || {}),
  ...(((s.routineOv || {})[n] || {})[t] || {}),
  frozen: !!(s.frozen || {})[t],
});

export const toggleKey = (t, s) => {
  let n = {
    ...(t || {}),
  };
  if (n[s]) {
    delete n[s];
  } else {
    n[s] = true;
  }
  return n;
};

// True when `name` is an original (built-in) name whose renamed exercise has
// its own saved copy, so the name is free to use again.
export const canReuseName = (t, name) => {
  let to = (t.renames || {})[name];
  return !!(to && (t.custom || {})[to] && !t.log.some((e) => e.ex === name));
};

export const allExerciseNames = (t) => {
  let s = new Set(Object.keys(t.renames || {}));
  return [
    ...new Set([
      ...Object.keys(EXERCISE_LIBRARY),
      ...Object.keys(t.custom || {}),
      ...t.log.map((n) => n.ex),
    ]),
  ]
    .filter(
      (n) =>
        n !== "Run" &&
        !(s.has(n) && !t.log.some((a) => a.ex === n)) &&
        !((t.removed || {})[n] && !(t.custom || {})[n]),
    )
    .sort();
};

export function loggedExerciseNames(t, s) {
  let n = [...new Set(t.log.map((l) => l.ex))].sort();
  if (!s) {
    return n;
  }
  let a = new Set(Object.values(t.plan || {}).flat());
  return n.filter((l) => l === "Run" || a.has(l));
}

export const entriesFor = (t, s) =>
  t
    .filter((n) => n.ex === s)
    .sort((n, a) =>
      n.date < a.date ? -1 : n.date > a.date ? 1 : n.id < a.id ? -1 : 1,
    );

export const realSets = (t) => t.filter((s) => s.r > 0);

export function fmtSets(t) {
  let s = realSets(t || []);
  return s.length
    ? s.every((n) => n.w === s[0].w)
      ? !(Number(s[0].w) > 0)
        ? `${s.map((n) => n.r).join(", ")} reps`
        : `${s.map((n) => n.r).join(", ")} at ${fmtNum(s[0].w)} lb`
      : `${s.map((n) => `${n.r}\xD7${fmtNum(n.w)}`).join(", ")} lb`
    : "";
}

export function historyForRoutine(t, s, n) {
  let a = entriesFor(t.log, s);
  let l = t.routineOv || {};
  let o = Object.keys(l).filter(
    (r) => l[r] && l[r][s] && l[r][s].goal !== void 0,
  );
  if (!o.length) {
    return a;
  }
  let u = new Map((t.workouts || []).map((r) => [r.date, r.day]));
  let i = (r) => r.rt || u.get(r.date) || null;
  // A routine with its own rep goal keeps its own history, but until it
  // has some, it starts from the exercise's history everywhere else.
  let own = n && o.includes(n) ? a.filter((r) => i(r) === n) : null;
  if (own) return own.length ? own : a;
  return a.filter((r) => !o.includes(i(r)));
}

export function makeDeloadFilter(t) {
  let s = t.workouts || [];
  let n = new Set(
    s.filter((l) => l && l.deload).map((l) => l.date + "|" + l.day),
  );
  let a = new Map(s.map((l) => [l.date, l.day]));
  return (l) =>
    l.dl === true ||
    (n.size > 0 && n.has(l.date + "|" + (l.rt || a.get(l.date) || "")));
}

export const withoutDeloads = (t, s) => {
  let n = makeDeloadFilter(t);
  return s.filter((a) => !n(a));
};

export const copyRoutineOverrides = (t, s, n) =>
  t.routineOv && t.routineOv[s]
    ? {
        ...t.routineOv,
        [n]: JSON.parse(JSON.stringify(t.routineOv[s])),
      }
    : t.routineOv;

export const renameKey = (t, s, n) => {
  let a = {};
  Object.keys(t || {}).forEach((l) => {
    a[l === s ? n : l] = t[l];
  });
  return a;
};

export const omitKey = (t, s) => {
  let n = {
    ...(t || {}),
  };
  delete n[s];
  return n;
};

export const moveKey = (t, s, n) => {
  if (!t || !t[s]) {
    return t;
  }
  let a = {
    ...t,
    [n]: t[s],
  };
  delete a[s];
  return a;
};

export const deleteKey = (t, s) => {
  if (!t || !t[s]) {
    return t;
  }
  let n = {
    ...t,
  };
  delete n[s];
  return n;
};

export function setRoutineOverride(t, s, n, a) {
  let l = getExerciseConfig(n, t);
  let o = {
    ...(t.routineOv || {}),
  };
  let u = {
    ...(o[s] || {}),
  };
  let i = {
    ...(u[n] || {}),
  };
  Object.keys(a).forEach((r) => {
    if (a[r] === l[r]) {
      delete i[r];
    } else {
      i[r] = a[r];
    }
  });
  if (Object.keys(i).length) {
    u[n] = i;
  } else {
    delete u[n];
  }
  if (Object.keys(u).length) {
    o[s] = u;
  } else {
    delete o[s];
  }
  return o;
}

export function clearRoutineOverride(t, s, n) {
  let a = {
    ...(t.routineOv || {}),
  };
  let l = {
    ...(a[s] || {}),
  };
  delete l[n];
  if (Object.keys(l).length) {
    a[s] = l;
  } else {
    delete a[s];
  }
  return a;
}

const normName = (t) => (t || "").trim().toLowerCase();

export function renameExercise(t, s, n) {
  let a = (n || "").trim();
  if (!a) {
    return {
      error: "Give the exercise a name.",
    };
  }
  if (a.length > 40) {
    return {
      error: "Keep the name to 40 characters or fewer.",
    };
  }
  let l = allExerciseNames(t);
  if (s === "Run" || !l.includes(s)) {
    return {
      error: "That exercise can't be renamed.",
    };
  }
  if (a === s) {
    return {
      state: t,
      same: true,
    };
  }
  if (
    normName(a) === "run" ||
    l.some((L) => L !== s && normName(L) === normName(a))
  ) {
    return {
      error: "You already have an exercise with that name.",
    };
  }
  let o = t.renames || {};
  let u = Object.keys(o).find((L) => normName(L) === normName(a));
  let i = u !== void 0 && o[u] === s;
  // A built-in name that was renamed away can be reused once the renamed
  // exercise keeps its own copy; the old link is dropped.
  let reuse = u !== void 0 && !i && canReuseName(t, u);
  if (u !== void 0 && !i && !reuse) {
    return {
      error: `"${u}" is the original name of "${o[u]}". Rename that one back instead, or pick another name.`,
    };
  }
  let r = i ? u : a;
  let f = nowISO();
  let h = (L) => (L === s ? r : L);
  let c = {
    ...(t.custom || {}),
  };
  let p = {
    ...(t.overrides || {}),
  };
  let C = {
    ...o,
  };
  let k = {
    ...getExerciseConfig(s, t),
  };
  if ((delete k.frozen, i)) {
    let L = {
      ...DEFAULT_EXERCISE,
      ...(EXERCISE_LIBRARY[r] || {}),
    };
    let U = {};
    ["muscles", "type", "sets", "goal", "inc", "mode", "start", "note"].forEach(
      (F) => {
        if (k[F] !== void 0 && JSON.stringify(k[F]) !== JSON.stringify(L[F])) {
          U[F] = k[F];
        }
      },
    );
    delete c[s];
    delete p[s];
    delete C[u];
    if (Object.keys(U).length) {
      p[r] = U;
    }
  } else if (c[s]) {
    c[r] = c[s];
    delete c[s];
    if (p[s]) {
      p[r] = p[s];
      delete p[s];
    }
    Object.keys(C).forEach((L) => {
      if (C[L] === s) {
        C[L] = r;
      }
    });
  } else {
    c[r] = {
      ...k,
      std: k.std || s,
    };
    delete p[s];
    C[s] = r;
  }
  if (reuse) {
    delete C[u];
    if (c[r] && EXERCISE_LIBRARY[r] && !c[r].std)
      c[r] = { ...c[r], std: "none" };
  }
  let v = {};
  Object.keys(t.baselines || {}).forEach((L) => {
    v[L.startsWith(s + "|") ? r + L.slice(s.length) : L] = t.baselines[L];
  });
  let N = {};
  Object.keys(t.routineOv || {}).forEach((L) => {
    N[L] = renameKey(t.routineOv[L], s, r);
  });
  let S = {};
  Object.keys(t.plan).forEach((L) => {
    S[L] = t.plan[L].map(h);
  });
  let w = (L) => {
    let U = {};
    Object.keys(L).forEach((F) => {
      U[F] =
        L[F] && L[F].like === s
          ? {
              ...L[F],
              like: r,
            }
          : L[F];
    });
    return U;
  };
  return {
    state: {
      ...t,
      custom: w(c),
      overrides: w(p),
      renames: C,
      plan: S,
      routineOv: N,
      baselines: v,
      frozen: renameKey(t.frozen, s, r),
      notes: renameKey(t.notes, s, r),
      log: t.log.map((L) =>
        L.ex === s
          ? {
              ...L,
              ex: r,
              mt: f,
            }
          : L,
      ),
      draft: t.draft
        ? {
            ...t.draft,
            items: t.draft.items.map((L) =>
              L.name === s
                ? {
                    ...L,
                    name: r,
                  }
                : L,
            ),
          }
        : t.draft,
    },
    name: r,
  };
}

// What deleting an exercise would erase, for the confirmation screen.
export function exerciseUsage(t, name) {
  let entries = t.log.filter((l) => l.ex === name);
  let dates = entries.map((l) => l.date).sort();
  return {
    sessions: entries.length,
    sets: entries.reduce((n, l) => n + realSets(l.sets).length, 0),
    first: dates[0] || null,
    last: dates[dates.length - 1] || null,
    routines: Object.keys(t.plan || {}).filter((r) => t.plan[r].includes(name)),
  };
}

// Permanently remove an exercise: its logged sessions (with tombstones so
// sync doesn't bring them back), its place in every routine, and its
// settings, note, freeze and medal baselines. A built-in exercise is also
// hidden from the exercise lists.
export function deleteExercise(t, name) {
  if (name === "Run") return t;
  let at = nowISO();
  let omit = (obj) => {
    let o = { ...(obj || {}) };
    delete o[name];
    return o;
  };
  let plan = {};
  Object.keys(t.plan || {}).forEach((r) => {
    plan[r] = t.plan[r].filter((x) => x !== name);
  });
  let routineOv = {};
  Object.keys(t.routineOv || {}).forEach((r) => {
    routineOv[r] = omit(t.routineOv[r]);
  });
  let baselines = {};
  Object.keys(t.baselines || {}).forEach((k) => {
    if (!k.startsWith(name + "|")) baselines[k] = t.baselines[k];
  });
  let renames = {};
  Object.keys(t.renames || {}).forEach((k) => {
    if (k !== name && t.renames[k] !== name) renames[k] = t.renames[k];
  });
  let gone = t.log.filter((l) => l.ex === name);
  let removed = { ...(t.removed || {}) };
  if (EXERCISE_LIBRARY[name]) removed[name] = true;
  let draft = t.draft
    ? {
        ...t.draft,
        items: (t.draft.items || []).filter((it) => it.name !== name),
      }
    : t.draft;
  return {
    ...t,
    log: t.log.filter((l) => l.ex !== name),
    deleted: [...(t.deleted || []), ...gone.map((l) => ({ id: l.id, at }))],
    plan,
    routineOv,
    baselines,
    renames,
    removed,
    custom: omit(t.custom),
    overrides: omit(t.overrides),
    frozen: omit(t.frozen),
    notes: omit(t.notes),
    draft,
  };
}

// "60, 60, 45 sec" for timed sets, plus "at 40 lb" when weight was carried.
export function fmtTimedSets(t) {
  let s = realSets(t || []);
  let times = fmtHoldTimes(s.map((n) => n.r));
  let ws = s.map((n) => Number(n.w) || 0);
  if (!ws.some((w) => w > 0)) return times;
  return ws.every((w) => w === ws[0])
    ? `${times} at ${fmtNum(ws[0])} lb`
    : `${times}, ${ws.map((w) => fmtNum(w)).join("/")} lb`;
}
