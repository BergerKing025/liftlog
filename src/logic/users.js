import { STATE_KEY } from "../constants.js";

export const DEFAULT_USER_ID = "brandon";

export const USERS_KEY = "liftlog-users-v1";

// The built-in Demo profile. It starts with sample history, is the active
// profile on a fresh install, can be deleted like any other profile, and
// is never synced to GitHub.
export const DEMO_USER_ID = "demo";

export const stateKeyFor = (t) =>
  t === DEFAULT_USER_ID ? STATE_KEY : STATE_KEY + "-" + t;

export const dirOf = (t) =>
  t.includes("/") ? t.slice(0, t.lastIndexOf("/") + 1) : "";

export const syncPathFor = (t, s) =>
  s === DEFAULT_USER_ID ? t.path : dirOf(t.path) + "data-" + s + ".json";

export const usersPathFor = (t) => dirOf(t.path) + "users.json";

// A fresh install: a blank main profile ("Me") plus the Demo profile.
export const defaultUsers = () => [
  {
    id: DEFAULT_USER_ID,
    name: "Me",
    icon: "tape",
    mt: "",
    at: "",
  },
  {
    id: DEMO_USER_ID,
    name: "Demo",
    icon: "tape",
    mt: "",
    at: "",
  },
];

export function mergeUsers(t, s) {
  let n = new Map();
  [...(t || []), ...(s || [])].forEach((a) => {
    let l = n.get(a.id);
    if (!l || (a.mt || "") > (l.mt || "")) {
      n.set(a.id, a);
    }
  });
  return [...n.values()].sort((a, l) =>
    (a.at || "") < (l.at || "")
      ? -1
      : (a.at || "") > (l.at || "")
        ? 1
        : a.id < l.id
          ? -1
          : 1,
  );
}

export const liveUsers = (t) => (t || []).filter((s) => s && !s.deleted);

export function stateSummary(t) {
  let s = (t && t.log) || [];
  let n = s.map((a) => a.date).sort();
  return {
    entries: s.length,
    workouts: new Set(s.filter((a) => a.ex !== "Run").map((a) => a.date)).size,
    runs: s.filter((a) => a.ex === "Run").length,
    weighIns: ((t && t.weights) || []).length,
    first: n[0] || null,
    last: n[n.length - 1] || null,
  };
}
