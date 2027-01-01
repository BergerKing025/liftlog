// Coins: earned from lifting, achievements and medals, spent in the shop
// (coming later). The balance is worked out from the whole log every time,
// so old workouts count and an edited or deleted workout changes it too.
// Only spending is stored (state.coinsSpent, a list of { id, cost, date }).

import { MEDAL_TIERS } from "../constants.js";
import { ALL_ACHIEVEMENTS } from "./achievements.js";
import { computeMedals } from "./medals.js";
import { runMinutes } from "./runs.js";
import { SET_CAP } from "./kaiju.js";

export const COINS_PER_SET = 2;
// Reaching each medal level pays once: Bronze, Silver, Gold, Platinum.
export const MEDAL_COINS = [10, 20, 40, 80];
export const medalCoins = (tier) => MEDAL_COINS[MEDAL_TIERS.indexOf(tier)] || 0;
// An achievement pays its points in coins.
export const achievementCoins = (id) =>
  (ALL_ACHIEVEMENTS.find((a) => a.id === id) || {}).pts || 0;

// Sets in one log entry, counted the way kaiju EXP counts them: a run is one
// set per 5 minutes (1 to 12).
const setsIn = (e) =>
  e.ex === "Run"
    ? Math.max(1, Math.min(12, Math.round((runMinutes(e.sets[0]) || 5) / 5)))
    : (e.sets || []).length;

// Coins from sets: each day's workout counts at most SET_CAP sets.
export function setCoins(state) {
  let byDay = {};
  (state.log || []).forEach((e) => {
    byDay[e.date] = (byDay[e.date] || 0) + setsIn(e);
  });
  let sets = Object.values(byDay).reduce((a, n) => a + Math.min(SET_CAP, n), 0);
  return { sets, coins: sets * COINS_PER_SET };
}

export function computeCoins(state) {
  let fromSets = setCoins(state);
  let achIds = Object.keys(state.achSeen || {});
  let ach = achIds.reduce((a, id) => a + achievementCoins(id), 0);
  let medals = 0;
  let medalLevels = 0;
  try {
    computeMedals(state).forEach((m) => {
      for (let i = 0; i < (m.level || 0); i++) medals += MEDAL_COINS[i];
      medalLevels += m.level || 0;
    });
  } catch {
    // No medals if the log can't be read.
  }
  let spent = (state.coinsSpent || []).reduce((a, p) => a + (p.cost || 0), 0);
  let earned = fromSets.coins + ach + medals;
  return {
    sets: fromSets.sets,
    setCoins: fromSets.coins,
    achievements: achIds.length,
    achCoins: ach,
    medalLevels,
    medalCoins: medals,
    earned,
    spent,
    balance: earned - spent,
  };
}

// Coins one finished workout earned, from its summary.
export function workoutCoins({ sets = 0, ach = [], unlocks = [] }) {
  let setC = sets * COINS_PER_SET;
  let achC = ach.reduce((a, x) => a + (x.pts || 0), 0);
  // A medal can jump more than one level in a workout: each level pays.
  let medalC = unlocks.reduce((a, u) => {
    let to = u.level || MEDAL_TIERS.indexOf(u.tier) + 1;
    let from = u.from != null ? u.from : to - 1;
    for (let i = from; i < to; i++) a += MEDAL_COINS[i] || 0;
    return a;
  }, 0);
  return { sets: setC, ach: achC, medals: medalC, total: setC + achC + medalC };
}
