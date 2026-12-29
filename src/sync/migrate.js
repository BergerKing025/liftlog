import { githubList, githubRead, githubReadText } from "./github.js";
import { mergeStates, SYNC_KEY } from "./sync.js";
import {
  cloudReadState,
  cloudWriteState,
  healthKey,
  readDoc,
  writeDoc,
} from "./cloud.js";
import { loadState } from "../logic/state.js";
import {
  DEFAULT_USER_ID,
  DEMO_USER_ID,
  dirOf,
  stateKeyFor,
  syncPathFor,
  usersPathFor,
} from "../logic/users.js";
import { loadHealth, mergeSteps, parseHealthCsv } from "../logic/health.js";

// One-time move from the old GitHub sync to an account. The first time a
// device with GitHub sync set up signs in, everything in the GitHub repo
// (profiles, workouts, steps) is merged into this device and the account,
// then the GitHub settings and token are removed from the device.

export async function oldGitHubSync() {
  try {
    let r = await window.storage.get(SYNC_KEY);
    let c = r && r.value && JSON.parse(r.value);
    if (c && c.repo && c.token)
      return { branch: "main", path: "liftlog/data.json", ...c };
  } catch {}
  return null;
}

export async function forgetGitHubSync() {
  try {
    await window.storage.delete(SYNC_KEY);
  } catch {}
}

const healthDir = (cfg, uid) =>
  dirOf(cfg.path) + (uid === DEFAULT_USER_ID ? "health" : "health-" + uid);

async function githubSteps(cfg, uid) {
  let list = await githubList({ ...cfg, path: healthDir(cfg, uid) });
  let steps = {};
  for (let f of (list || [])
    .filter((f) => /\.(csv|txt)$/i.test(f.name))
    .sort((a, b) => (a.name < b.name ? -1 : 1)))
    Object.assign(
      steps,
      parseHealthCsv(await githubReadText({ ...cfg, path: f.path })),
    );
  return steps;
}

// Returns the profile list from GitHub (or null). `liveUid` is the profile
// on screen: its merged state is returned as `live` so the app can show it;
// every other profile is saved to this device and the account here.
export async function importFromGitHub(cfg, liveUid) {
  let u = await githubRead({ ...cfg, path: usersPathFor(cfg) }, "users");
  let users = u ? u.users : [];
  let ids = new Set([DEFAULT_USER_ID]);
  users.forEach((x) => !x.deleted && x.id !== DEMO_USER_ID && ids.add(x.id));
  let live = null;
  for (let id of ids) {
    let g = await githubRead({ ...cfg, path: syncPathFor(cfg, id) });
    let steps = {};
    try {
      steps = await githubSteps(cfg, id);
    } catch {}
    if (Object.keys(steps).length) mergeSteps(id, steps, "");
    if (!g) continue;
    let { state } = await loadState(id);
    let merged = {
      ...mergeStates({ ...state, draft: null }, g.state),
      uid: id,
    };
    if (id === liveUid) {
      live = merged;
      continue;
    }
    merged = { ...merged, draft: state.draft || null };
    try {
      await window.storage.set(stateKeyFor(id), JSON.stringify(merged));
    } catch {}
    // Other profiles go straight to the account; the one on screen is
    // saved by the normal sync right after this.
    for (let tries = 0; tries < 3; tries++) {
      let c = await cloudReadState(id);
      let out = c ? mergeStates(merged, c.state) : merged;
      try {
        await cloudWriteState(id, out, c && c.sha);
        break;
      } catch (e) {
        if (e.status !== 409) throw e;
      }
    }
    let h = loadHealth(id).steps;
    if (Object.keys(h).length) {
      let r = await readDoc(healthKey(id));
      let all = { ...((r && r.doc && r.doc.steps) || {}) };
      Object.keys(h).forEach((d) => {
        if (!(all[d] >= h[d])) all[d] = h[d];
      });
      try {
        await writeDoc(healthKey(id), { steps: all }, r && r.version);
      } catch {}
    }
  }
  return { users, live };
}
