import { mergeKaiju } from "../logic/kaiju.js";
// The old GitHub sync settings (repo and token). Only read once, to move
// that data into an account (see migrate.js).
export const SYNC_KEY = "liftlog-sync-v1";

// Account sync settings for this device. `account` is the account the
// last sync ran for.
export const CLOUD_KEY = "liftlog-cloud-v1";
export const DEFAULT_CLOUD = {
  auto: true,
  lastAt: "",
  lastHash: "",
  account: "",
};

// Look-and-feel settings. They sync like everything else; this list is
// used so a new user starts with the current look, and so data synced
// before these settings were included doesn't wipe a device's look.
export const APPEARANCE_SETTINGS = [
  "weightLook",
  "tapeColor",
  "appIcon",
  "medalSort",
  "confetti",
  "histRoutines",
];

// Settings that stay on one device and never sync.
export const LOCAL_ONLY_SETTINGS = ["layout", "theme", "palette"];

// This device's own copy of those settings, shared by every profile on it.
// It wins over whatever a profile's saved data or a sync says.
const DEVICE_KEY = "liftlog-device-v1";
export function deviceSettings() {
  try {
    return JSON.parse(localStorage.getItem(DEVICE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}
export function saveDeviceSettings(settings) {
  let d = { ...deviceSettings() };
  LOCAL_ONLY_SETTINGS.forEach((k) => {
    if (settings && settings[k] !== void 0) d[k] = settings[k];
  });
  try {
    localStorage.setItem(DEVICE_KEY, JSON.stringify(d));
  } catch {}
}

const compareEntries = (t, s) =>
  t.date < s.date
    ? -1
    : t.date > s.date
      ? 1
      : t.id < s.id
        ? -1
        : t.id > s.id
          ? 1
          : 0;

export function syncableState(t) {
  let s = {
    ...(t.settings || {}),
  };
  LOCAL_ONLY_SETTINGS.forEach((n) => {
    delete s[n];
  });
  return {
    ...t,
    draft: null,
    updatedAt: null,
    achSeen: void 0,
    vacations: [...(t.vacations || [])].sort((n, a) =>
      n.start + n.id < a.start + a.id ? -1 : 1,
    ),
    settings: s,
    log: [...(t.log || [])].sort(compareEntries),
    weights: [...(t.weights || [])].sort(compareEntries),
    workouts: [...(t.workouts || [])].sort((n, a) =>
      n.date + n.day < a.date + a.day
        ? -1
        : n.date + n.day > a.date + a.day
          ? 1
          : 0,
    ),
    deleted: [...(t.deleted || [])].sort((n, a) =>
      n.id < a.id ? -1 : n.id > a.id ? 1 : 0,
    ),
  };
}

const stableStringify = (t) =>
  JSON.stringify(t, (s, n) =>
    n && typeof n == "object" && !Array.isArray(n)
      ? Object.keys(n)
          .sort()
          .reduce((a, l) => {
            a[l] = n[l];
            return a;
          }, {})
      : n,
  );

const hashString = (t) => {
  let s = 5381;
  for (let n = 0; n < t.length; n++) {
    s = ((s << 5) + s + t.charCodeAt(n)) | 0;
  }
  return s + ":" + t.length;
};

export const stateHash = (t) => hashString(stableStringify(syncableState(t)));

export const usersHash = (t) =>
  hashString(
    stableStringify(
      [...t]
        .sort((s, n) => (s.id < n.id ? -1 : 1))
        .map((s) => ({
          id: s.id,
          name: s.name,
          icon: s.icon,
          mt: s.mt || "",
          at: s.at || "",
          del: !!s.deleted,
        })),
    ),
  );

export const combinedHash = (t, s) => stateHash(t) + "|" + usersHash(s);

export const toBase64 = (t) => btoa(unescape(encodeURIComponent(t)));

export const fromBase64 = (t) =>
  decodeURIComponent(escape(atob(t.replace(/\s/g, ""))));

function mergeEarliest(t, s) {
  let n = {
    ...(t || {}),
  };
  Object.keys(s || {}).forEach((a) => {
    if (!n[a] || s[a] < n[a]) {
      n[a] = s[a];
    }
  });
  return n;
}

// Device-only settings always come from this device's copy, never the other.
function localOnly(settings, mine) {
  mine = { ...mine, ...deviceSettings() };
  let out = { ...settings };
  LOCAL_ONLY_SETTINGS.forEach((c) => {
    if (mine[c] !== void 0) out[c] = mine[c];
    else delete out[c];
  });
  return out;
}

export function mergeStates(t, s) {
  let n = (t.updatedAt || "") >= (s.updatedAt || "");
  let a = n ? t : s;
  let l = n ? s : t;
  let o = new Map();
  [...(t.deleted || []), ...(s.deleted || [])].forEach((c) => {
    let p = o.get(c.id);
    if (!p || c.at > p.at) {
      o.set(c.id, c);
    }
  });
  let u = (c, p) => {
    let C = new Map();
    [...(c || []), ...(p || [])].forEach((k) => {
      let v = C.get(k.id);
      if (!v || (k.mt || "") > (v.mt || "")) {
        C.set(k.id, k);
      }
    });
    return [...C.values()].filter((k) => {
      let v = o.get(k.id);
      return !v || (k.mt || "") > v.at;
    });
  };
  let i = u(t.log, s.log).sort(compareEntries);
  let r = new Map();
  u(t.weights, s.weights).forEach((c) => {
    let p = r.get(c.date);
    if (
      !p ||
      (c.mt || "") > (p.mt || "") ||
      ((c.mt || "") === (p.mt || "") && c.id > p.id)
    ) {
      r.set(c.date, c);
    }
  });
  let f = new Map();
  [...(t.workouts || []), ...(s.workouts || [])].forEach((c) =>
    f.set(c.date + "|" + c.day, c),
  );
  let h = {};
  LOCAL_ONLY_SETTINGS.forEach((c) => {
    if ((t.settings || {})[c] !== void 0) {
      h[c] = t.settings[c];
    }
  });
  // If the newer copy predates appearance syncing, keep the older copy's look.
  let look = {};
  APPEARANCE_SETTINGS.forEach((c) => {
    if ((l.settings || {})[c] !== void 0) {
      look[c] = l.settings[c];
    }
  });
  return {
    ...a,
    log: i,
    weights: [...r.values()].sort(compareEntries),
    workouts: [...f.values()],
    baselines: {
      ...(l.baselines || {}),
      ...(a.baselines || {}),
    },
    deleted: [...o.values()],
    vacations: u(t.vacations, s.vacations).sort((c, p) =>
      c.start + c.id < p.start + p.id ? -1 : 1,
    ),
    startedAt: mergeEarliest(t.startedAt, s.startedAt),
    settings: localOnly(
      {
        ...look,
        ...(a.settings || {}),
      },
      h,
    ),
    updatedAt:
      (t.updatedAt || "") > (s.updatedAt || "") ? t.updatedAt : s.updatedAt,
    draft: t.draft || null,
    uid: t.uid || s.uid,
    achSeen: t.achSeen || s.achSeen,
    kaiju: mergeKaiju(a.kaiju, l.kaiju),
  };
}
