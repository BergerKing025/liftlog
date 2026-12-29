import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { STATE_KEY } from "./constants.js";
import {
  APPEARANCE_SETTINGS,
  LOCAL_ONLY_SETTINGS,
  SYNC_KEY,
} from "./sync/sync.js";
import {
  DEMO_USER_ID,
  USERS_KEY,
  liveUsers,
  stateKeyFor,
} from "./logic/users.js";
import { RESET_LOOK_KEY } from "./logic/state.js";

// One-time wipe (Dec 2026) for devices that never connected GitHub sync:
// clears every profile's history, keeps the look (theme, layout, etc.).
const RESET_FLAG = "liftlog-reset-2026-12b";
try {
  if (!localStorage.getItem(RESET_FLAG)) {
    let cfg = JSON.parse(localStorage.getItem(SYNC_KEY) || "null");
    if (!(cfg && cfg.token && cfg.repo)) {
      let look = {};
      try {
        let u = JSON.parse(localStorage.getItem(USERS_KEY) || "null");
        let cur = JSON.parse(
          localStorage.getItem(stateKeyFor((u && u.current) || "")) || "null",
        );
        [...APPEARANCE_SETTINGS, ...LOCAL_ONLY_SETTINGS].forEach((k) => {
          if (cur && cur.settings && cur.settings[k] !== undefined)
            look[k] = cur.settings[k];
        });
      } catch {}
      Object.keys(localStorage)
        .filter(
          (k) =>
            k === USERS_KEY ||
            k.startsWith(STATE_KEY) ||
            k.startsWith("liftlog-state") ||
            k.startsWith("liftlog-health"),
        )
        .forEach((k) => localStorage.removeItem(k));
      if (Object.keys(look).length)
        localStorage.setItem(RESET_LOOK_KEY, JSON.stringify(look));
    }
    localStorage.setItem(RESET_FLAG, "1");
  }
} catch {}

window.storage = {
  get: async (t) => {
    let s = localStorage.getItem(t);
    if (s === null) {
      throw new Error("not found");
    }
    return {
      key: t,
      value: s,
    };
  },
  set: async (t, s) => {
    localStorage.setItem(t, s);
    return {
      key: t,
      value: s,
    };
  },
  delete: async (t) => {
    localStorage.removeItem(t);
    return {
      key: t,
      deleted: true,
    };
  },
};

// On a device where Demo is the only profile in use (no GitHub sync and no
// other profile with any history), Demo goes back to its sample data at
// most 24 hours after it started, so visitors always get a fresh demo.
const DEMO_SINCE = "liftlog-demo-since";
const DEMO_TTL = 24 * 60 * 60 * 1000;
function demoOnly() {
  let cfg = JSON.parse(localStorage.getItem(SYNC_KEY) || "null");
  if (cfg && cfg.token && cfg.repo) return false;
  if (localStorage.getItem("liftlog-auth")) return false;
  let u = JSON.parse(localStorage.getItem(USERS_KEY) || "null");
  let users = u && Array.isArray(u.users) ? liveUsers(u.users) : [];
  return users.every((x) => {
    if (x.id === DEMO_USER_ID) return true;
    let st = JSON.parse(localStorage.getItem(stateKeyFor(x.id)) || "null");
    return !st || (!(st.log || []).length && !(st.weights || []).length);
  });
}
// Returns true if Demo was reset.
function expireDemo() {
  try {
    if (!demoOnly()) {
      localStorage.removeItem(DEMO_SINCE);
      return false;
    }
    let since = +localStorage.getItem(DEMO_SINCE) || 0;
    if (!since) {
      localStorage.setItem(DEMO_SINCE, String(Date.now()));
      return false;
    }
    if (Date.now() - since < DEMO_TTL) return false;
    let key = stateKeyFor(DEMO_USER_ID);
    let cur = JSON.parse(localStorage.getItem(key) || "null");
    let look = {};
    [...APPEARANCE_SETTINGS, ...LOCAL_ONLY_SETTINGS].forEach((k) => {
      if (cur && cur.settings && cur.settings[k] !== undefined)
        look[k] = cur.settings[k];
    });
    if (Object.keys(look).length)
      localStorage.setItem(RESET_LOOK_KEY, JSON.stringify(look));
    localStorage.removeItem(key);
    localStorage.removeItem("liftlog-health-v1-" + DEMO_USER_ID);
    localStorage.setItem(DEMO_SINCE, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}
expireDemo();
// Also check while the app stays open (e.g. a tab left running).
let checkDemo = () => {
  if (expireDemo()) window.location.reload();
};
setInterval(checkDemo, 10 * 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") checkDemo();
});

// If the app fails to start, show what went wrong instead of a blank screen.
function showStartError(msg, force) {
  let root = document.getElementById("root");
  // Only when nothing is on screen yet; a later error leaves the app alone.
  if (!root || (!force && root.querySelector(".ll > :not(style)"))) return;
  root.innerHTML =
    '<div style="font:15px -apple-system,system-ui,sans-serif;color:#18231E;background:#EDF0ED;min-height:100vh;box-sizing:border-box;padding:64px 24px">' +
    "<b>LiftLog couldn't start.</b><p>Send this to support:</p>" +
    '<pre style="white-space:pre-wrap;font-size:12px"></pre>' +
    '<button style="font:inherit;padding:10px 16px;border-radius:10px;border:1px solid #9AA59E;background:#fff">Try again</button></div>';
  root.querySelector("pre").textContent = String(msg).slice(0, 2000);
  root.querySelector("button").onclick = () => location.reload();
}
class StartGuard extends React.Component {
  constructor(p) {
    super(p);
    this.state = { err: null };
  }
  static getDerivedStateFromError(err) {
    return { err };
  }
  render() {
    if (this.state.err) {
      setTimeout(
        () =>
          showStartError(
            (this.state.err && this.state.err.stack) || this.state.err,
            true,
          ),
        0,
      );
      return null;
    }
    return this.props.children;
  }
}
window.addEventListener("error", (e) =>
  showStartError((e.error && e.error.stack) || e.message),
);
window.addEventListener("unhandledrejection", (e) => {
  showStartError(e.reason && (e.reason.stack || e.reason));
});

createRoot(document.getElementById("root")).render(
  <StartGuard>
    <App />
  </StartGuard>,
);
