import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { STATE_KEY } from "./constants.js";
import {
  APPEARANCE_SETTINGS,
  LOCAL_ONLY_SETTINGS,
  SYNC_KEY,
} from "./sync/sync.js";
import { USERS_KEY, stateKeyFor } from "./logic/users.js";
import { RESET_LOOK_KEY } from "./logic/state.js";

// One-time wipe (Dec 2026) for devices that never connected GitHub sync:
// clears every profile's history, keeps the look (theme, layout, etc.).
const RESET_FLAG = "liftlog-reset-2026-12";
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

createRoot(document.getElementById("root")).render(<App />);
