import { EVOLVE_AT, KAIJU, RENAMED_KINDS, kaijuById } from "../data/kaiju.js";
import { getExerciseConfig } from "./exercises.js";
import { runMinutes } from "./runs.js";

// Kaiju: a team of up to three goes on every workout and earns XP, and each
// finished workout brings an encounter. State lives in state.kaiju:
//
//   { v: 1, team: [key, ...], owned: { key: { sp, xp, nick, met, metDay, workouts } } }
//
// Owned kaiju are kept per copy, so you can have more than one of a kind. The
// first copy of a kind is keyed by its id (as in older saves, which have no
// sp field); more copies get "<id>~<suffix>". sp is the kind's id.
//
// XP is the same for every strength level: it counts sets, not pounds.

export const TEAM_SIZE = 3;
export const XP_PER_SET = 5;
export const SET_CAP = 25; // sets counted per workout
export const PR_BONUS = 20;
export const PLAN_BONUS = 10;
export const TYPE_BONUS = 10; // per counted set that works the kaiju's muscles
// A kind with one type earns its type bonus twice over, so it doesn't level
// slower than kinds whose two types match more of your sets.
export const typeBonusFor = (sp) =>
  TYPE_BONUS * ((sp.types || []).length === 1 ? 2 : 1);
// Chance an encounter is a kind's second form (met at the level it evolves
// at). Final forms are never met: you level up to them.
export const STAGE2_CHANCE = 0.25;
// For now, while the starter pick is being built: every kind's first form is
// unlocked so the team and XP can be tried out. Copies added this way are
// marked trial: true.
export const TRIAL_UNLOCK_ALL = true;
const RARITY_WEIGHT = { common: 6, uncommon: 3, rare: 1 };

// Total XP needed to reach a level: Lv 2 at 100, then 200 more, 300 more...
export const xpForLevel = (lv) => 50 * lv * (lv - 1);
export const levelOf = (xp) =>
  Math.max(1, Math.floor((1 + Math.sqrt(1 + (xp || 0) / 12.5)) / 2));
export const stageOf = (lv) => EVOLVE_AT.filter((l) => lv >= l).length;

export function levelInfo(xp) {
  let lv = levelOf(xp);
  let base = xpForLevel(lv);
  let next = xpForLevel(lv + 1);
  return { lv, into: (xp || 0) - base, need: next - base };
}

// Evolution stage for this kaiju (milestone kaiju have one form).
export const stageFor = (sp, xp) =>
  Math.min(stageOf(levelOf(xp)), sp.forms.length - 1);
export const formName = (sp, xp) => sp.forms[stageFor(sp, xp)] || sp.name;
export const displayName = (sp, o) =>
  (o && o.nick) || formName(sp, (o && o.xp) || 0);

// The kind of an owned copy, from its key.
export const speciesId = (key, o) =>
  (o && o.sp) || String(key || "").split("~")[0];
export const speciesOf = (k, key) =>
  kaijuById(speciesId(key, k && k.owned && k.owned[key]));
// Every owned copy of a kind, highest XP first.
export const copiesOf = (k, spId) =>
  Object.keys((k && k.owned) || {})
    .filter((key) => speciesId(key, k.owned[key]) === spId)
    .sort((a, b) => (k.owned[b].xp || 0) - (k.owned[a].xp || 0));
// A free key for a new copy.
function newKey(owned, spId, date, rand, released) {
  let taken = (key) => owned[key] || (released && released[key] != null);
  if (!taken(spId)) return spId;
  let key;
  do
    key =
      spId +
      "~" +
      String(date || "").replace(/-/g, "") +
      Math.floor(rand() * 1679616)
        .toString(36)
        .padStart(4, "0");
  while (taken(key));
  return key;
}

// A new account starts with no kaiju: the first visit to the Kaiju tab asks
// you to choose a starter (chooseStarter). `picked` marks that it's done.
export function starterKaiju() {
  return { v: 1, team: [], owned: {}, picked: false };
}

export const STARTERS = KAIJU.filter((k) => k.starter);

// The starter screen shows until a starter has been chosen. Accounts from
// before the screen existed see it once too (their kaiju are kept).
export const needsStarter = (k) => !!k && !k.picked;

// Take the chosen starter: your own copy (a fresh one, or the trial copy made
// yours) leads the team; anyone already on the team stays behind it.
export function chooseStarter(state, spId, date, day) {
  let k = state.kaiju || starterKaiju();
  let owned = { ...k.owned };
  let key = spId;
  let cur = owned[key];
  if (cur && speciesId(key, cur) === spId) {
    let { trial, ...mine } = cur;
    owned[key] = {
      ...mine,
      met: trial ? date : mine.met,
      metDay: trial ? day || "" : mine.metDay,
    };
  } else {
    key = newKey(owned, spId, date, Math.random, k.released);
    owned[key] = {
      sp: spId,
      xp: 0,
      nick: "",
      met: date,
      metDay: day || "",
      workouts: 0,
    };
  }
  let team = [
    key,
    ...(k.team || []).filter((t) => t !== key && owned[t]),
  ].slice(0, TEAM_SIZE);
  return {
    ...state,
    kaiju: { ...k, owned, team, picked: true, starter: spId },
  };
}

// Accounts from before Core 1 became the starter had Chonk instead. Their
// starter's progress (XP, nickname, workouts, met date) moves to Core 1 and
// Chonk leaves the team; he can still be met after workouts. Runs only while
// Chonk is owned and Core 1 isn't, so meeting Chonk later doesn't undo it.
export function migrateStarter(k) {
  k = renameKinds(k);
  if (!k || !k.owned || !k.owned.chonk || k.owned.pudgemallow) return k;
  let { chonk, ...rest } = k.owned;
  return {
    ...k,
    owned: { pudgemallow: chonk, ...rest },
    team: (k.team || []).map((id) => (id === "chonk" ? "pudgemallow" : id)),
  };
}

// Moves kinds that were renamed (RENAMED_KINDS) to their new ids: copy keys
// ("coregon", "coregon~…"), each copy's sp, the team and the starter.
export const renamedKey = (key) => {
  let [id, ...rest] = String(key).split("~");
  return RENAMED_KINDS[id] ? [RENAMED_KINDS[id], ...rest].join("~") : key;
};
export function renameKinds(k) {
  if (!k || !k.owned) return k;
  let keys = Object.keys(k.owned);
  let stale = (key) =>
    renamedKey(key) !== key || !!RENAMED_KINDS[k.owned[key].sp];
  if (
    !keys.some(stale) &&
    !(k.team || []).some((t) => renamedKey(t) !== t) &&
    !RENAMED_KINDS[k.starter]
  )
    return k;
  let owned = {};
  keys.forEach((key) => {
    let o = k.owned[key];
    owned[renamedKey(key)] =
      o.sp && RENAMED_KINDS[o.sp] ? { ...o, sp: RENAMED_KINDS[o.sp] } : o;
  });
  return {
    ...k,
    owned,
    team: (k.team || []).map(renamedKey),
    ...(k.starter ? { starter: RENAMED_KINDS[k.starter] || k.starter } : {}),
  };
}

// Adds the first form of every kind not owned yet (TRIAL_UNLOCK_ALL).
function trialUnlock(k, date) {
  let missing = KAIJU.filter(
    (sp) =>
      !sp.unlock &&
      !copiesOf(k, sp.id).length &&
      !k.owned[sp.id] &&
      !(k.dex && k.dex[sp.id] != null),
  );
  if (!missing.length) return k;
  let owned = { ...k.owned };
  missing.forEach(
    (sp) =>
      (owned[sp.id] = {
        sp: sp.id,
        xp: 0,
        nick: "",
        met: date,
        metDay: "",
        workouts: 0,
        trial: true,
      }),
  );
  return { ...k, owned };
}

export function ensureKaiju(state, date) {
  let k =
    state.kaiju && state.kaiju.owned
      ? migrateStarter(state.kaiju)
      : starterKaiju(date, "");
  if (TRIAL_UNLOCK_ALL) k = trialUnlock(k, date);
  return k === state.kaiju ? state : { ...state, kaiju: k };
}

// A cardio exercise (a run, or a custom exercise of the Cardio type) counts
// for the Cardio type.
const musclesOf = (state, ex) => {
  let c = getExerciseConfig(ex, state) || {};
  let ms = c.muscles || [];
  return c.type === "Cardio" || ex === "Run" ? [...ms, "Cardio"] : ms;
};
// A run counts as one set per 5 minutes (1 to 12), so a longer run earns more.
const setsIn = (e) =>
  e.ex === "Run"
    ? Math.max(1, Math.min(12, Math.round((runMinutes(e.sets[0]) || 5) / 5)))
    : e.sets.length;

// Sets per muscle group in a workout, counting at most SET_CAP sets in the
// order they were logged.
function countSets(state, entries) {
  let left = SET_CAP;
  let total = 0;
  let byMuscle = {};
  let perEx = [];
  entries.forEach((e) => {
    let n = Math.min(left, setsIn(e));
    if (n <= 0) return;
    left -= n;
    total += n;
    let ms = musclesOf(state, e.ex);
    perEx.push({ ms, n });
    ms.forEach((m) => (byMuscle[m] = (byMuscle[m] || 0) + n));
  });
  return { total, byMuscle, perEx };
}

const setsOnTypes = (counts, types) =>
  counts.perEx.reduce(
    (a, x) => a + (x.ms.some((m) => types.includes(m)) ? x.n : 0),
    0,
  );

// Which kind shows up, and in which form: the first, or now and then the
// second (never the final form).
function pickEncounter(counts, rand) {
  let sp = pickKind(counts, rand);
  let stage = sp.forms.length >= 3 && rand() < STAGE2_CHANCE ? 1 : 0;
  return { sp, stage };
}

function pickKind(counts, rand) {
  let pool = KAIJU.filter((k) => !k.unlock); // starters can show up too
  // Cardio kaiju only ever show up after cardio (a run).
  let weights = pool.map(
    (k) =>
      RARITY_WEIGHT[k.rarity] *
      (setsOnTypes(counts, k.types) > 0
        ? 1 + setsOnTypes(counts, k.types)
        : k.types.includes("Cardio")
          ? 0
          : 0.15),
  );
  let sum = weights.reduce((a, b) => a + b, 0);
  let r = rand() * sum;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

const gain = (o, xp) => ({ ...o, xp: (o.xp || 0) + xp });

// Called when a workout is finished. Returns the new state and what happened,
// for the screens that play after the workout.
export function applyWorkout(
  state,
  { entries, prs, finishedPlan, date, day, unlockedAch },
  rand = Math.random,
) {
  state = ensureKaiju(state, date);
  let k = state.kaiju;
  let owned = { ...k.owned };
  let counts = countSets(state, entries);
  let base =
    counts.total * XP_PER_SET +
    (prs && prs.length ? PR_BONUS : 0) +
    (finishedPlan ? PLAN_BONUS : 0);
  let gains = k.team
    .filter((id) => owned[id] && speciesOf(k, id))
    .map((id) => {
      let sp = speciesOf(k, id);
      let typeSets = setsOnTypes(counts, sp.types);
      let bonus = typeSets * typeBonusFor(sp);
      let before = owned[id].xp || 0;
      owned[id] = {
        ...gain(owned[id], base + bonus),
        workouts: (owned[id].workouts || 0) + 1,
      };
      return {
        id,
        before,
        after: owned[id].xp,
        base,
        bonus,
        typeSets,
        evolved: stageFor(sp, owned[id].xp) > stageFor(sp, before),
      };
    });
  let meets = [];
  // Milestone kaiju join when their achievement is earned.
  KAIJU.filter(
    (sp) =>
      sp.unlock &&
      unlockedAch &&
      unlockedAch[sp.unlock.ach] &&
      !copiesOf({ owned }, sp.id).length,
  ).forEach((sp) => {
    owned[sp.id] = {
      sp: sp.id,
      xp: 0,
      nick: "",
      met: date,
      metDay: day || "",
      workouts: 0,
    };
    meets.push({ id: sp.id, sp: sp.id, isNew: true, milestone: true });
  });
  // Every workout with sets brings a new copy, even of a kind you have.
  if (counts.total > 0) {
    let { sp, stage } = pickEncounter(counts, rand);
    let dup = copiesOf({ owned }, sp.id).length > 0;
    let key = newKey(owned, sp.id, date, rand, k.released);
    owned[key] = {
      sp: sp.id,
      xp: stage ? xpForLevel(EVOLVE_AT[stage - 1]) : 0,
      nick: "",
      met: date,
      metDay: day || "",
      workouts: 0,
    };
    meets.push({ id: key, sp: sp.id, isNew: true, dup, stage });
  }
  return {
    state: { ...state, kaiju: { ...k, owned } },
    result: {
      day: day || "",
      sets: counts.total,
      setXp: counts.total * XP_PER_SET,
      pr: !!(prs && prs.length),
      prs: (prs || []).length,
      plan: !!finishedPlan,
      base,
      gains,
      meets,
    },
  };
}

// ---- Changes from the screens -------------------------------------------

const withKaiju = (state, fn) => {
  let s = ensureKaiju(state, "");
  return { ...s, kaiju: fn(s.kaiju) };
};

export const setNickname = (state, id, nick) =>
  withKaiju(state, (k) =>
    k.owned[id]
      ? {
          ...k,
          owned: {
            ...k.owned,
            [id]: {
              ...k.owned[id],
              nick: String(nick || "")
                .trim()
                .slice(0, 24),
            },
          },
        }
      : k,
  );

export const addToTeam = (state, id, replace) =>
  withKaiju(state, (k) => {
    if (!k.owned[id] || k.team.includes(id)) return k;
    let team = replace
      ? k.team.map((t) => (t === replace ? id : t))
      : [...k.team, id];
    return { ...k, team: team.slice(0, TEAM_SIZE) };
  });

export const removeFromTeam = (state, id) =>
  withKaiju(state, (k) =>
    k.team.length > 1 ? { ...k, team: k.team.filter((t) => t !== id) } : k,
  );

// ---- Favorites, releasing and XP tokens ----------------------------------
//
// A favorite can't be released, and neither can a team member or your last
// kaiju. Releasing one gives an XP token for its kind, which feeds another
// kaiju of the same kind for XP_TOKEN XP. Released keys are remembered so a
// sync with an older copy doesn't bring them back, and k.dex keeps the best
// form you reached so the Gymdex still counts it.
export const XP_TOKEN = 60;

export const toggleFavorite = (state, id) =>
  withKaiju(state, (k) =>
    k.owned[id]
      ? {
          ...k,
          owned: {
            ...k.owned,
            [id]: { ...k.owned[id], fav: !k.owned[id].fav },
          },
        }
      : k,
  );

// Why this kaiju can't be released, or null if it can.
export function releaseBlock(k, id) {
  if (!k || !k.owned[id]) return "missing";
  if (k.owned[id].fav) return "favorite";
  if (k.team.includes(id)) return "team";
  if (Object.keys(k.owned).length <= 1) return "last";
  return null;
}

export const tokensFor = (k, spId) => (k && k.tokens && k.tokens[spId]) || 0;

// The best form reached of a kind, counting released kaiju (-1: not yet).
export function dexStage(k, sp) {
  let best = Math.max(
    -1,
    ...copiesOf(k, sp.id).map((c) => stageFor(sp, k.owned[c].xp)),
  );
  let seen = k && k.dex && k.dex[sp.id];
  return seen != null ? Math.max(best, seen) : best;
}

export const releaseKaiju = (state, id, date) =>
  withKaiju(state, (k) => {
    if (releaseBlock(k, id)) return k;
    let o = k.owned[id];
    let spId = speciesId(id, o);
    let sp = kaijuById(spId);
    let owned = { ...k.owned };
    delete owned[id];
    let stage = sp ? stageFor(sp, o.xp) : 0;
    let dex = { ...(k.dex || {}) };
    dex[spId] = Math.max(dex[spId] != null ? dex[spId] : -1, stage);
    return {
      ...k,
      owned,
      dex,
      released: { ...(k.released || {}), [id]: date || "" },
      tokens: { ...(k.tokens || {}), [spId]: tokensFor(k, spId) + 1 },
    };
  });

export const feedToken = (state, id) =>
  withKaiju(state, (k) => {
    let o = k.owned[id];
    if (!o) return k;
    let spId = speciesId(id, o);
    if (tokensFor(k, spId) < 1) return k;
    return {
      ...k,
      owned: { ...k.owned, [id]: { ...o, xp: (o.xp || 0) + XP_TOKEN } },
      tokens: { ...k.tokens, [spId]: tokensFor(k, spId) - 1 },
    };
  });

// Merge two copies (two devices): every kaiju either copy has, with the
// higher XP for each; nicknames and the team come from the newer copy.
export function mergeKaiju(newer, older) {
  newer = migrateStarter(newer);
  older = migrateStarter(older);
  if (!newer || !newer.owned) return older || newer;
  if (!older || !older.owned) return newer;
  let owned = { ...older.owned };
  let released = { ...(older.released || {}), ...(newer.released || {}) };
  let dex = { ...(older.dex || {}) };
  Object.keys(newer.dex || {}).forEach(
    (sp) => (dex[sp] = Math.max(dex[sp] != null ? dex[sp] : -1, newer.dex[sp])),
  );
  Object.keys(newer.owned).forEach((id) => {
    let a = newer.owned[id];
    let b = owned[id];
    owned[id] = b
      ? {
          ...b,
          ...a,
          xp: Math.max(a.xp || 0, b.xp || 0),
          workouts: Math.max(a.workouts || 0, b.workouts || 0),
          met:
            a.met && b.met ? (a.met < b.met ? a.met : b.met) : a.met || b.met,
        }
      : a;
  });
  Object.keys(released).forEach((id) => delete owned[id]);
  let picked = !!(newer.picked || older.picked);
  let team = newer.team && newer.team.length ? newer.team : older.team || [];
  team = team.filter((id) => owned[id]);
  return {
    ...newer,
    owned,
    released,
    dex,
    team,
    picked,
    starter: newer.starter || older.starter,
  };
}

// Bestiary stats for one kaiju.
export function kaijuStats(state, id) {
  let sp = speciesOf(state.kaiju, id);
  let o = state.kaiju && state.kaiju.owned[id];
  if (!sp || !o) return null;
  let counts = {};
  (state.log || []).forEach((e) => {
    if (o.met && e.date < o.met) return;
    if (musclesOf(state, e.ex).some((m) => sp.types.includes(m)))
      counts[e.ex] = (counts[e.ex] || 0) + e.sets.length;
  });
  let fav = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || "";
  return {
    fav,
    workouts: o.workouts || 0,
    xp: o.xp || 0,
    met: o.met,
    metDay: o.metDay,
  };
}
