import React from "react";
import {
  goBack,
  hrefFor,
  navigate,
  navTabOf,
  useRoute,
  lastPageOutsideSettings,
  lastPageBehindDialog,
  isSettingsDialogPage,
  setExerciseDialogs,
  parseRoute,
} from "./lib/router.js";
import { DayPage } from "./screens/day/DayPage.jsx";
import { ExercisePage } from "./screens/exercise/ExercisePage.jsx";
import { NewExercisePage } from "./screens/exercises/NewExercisePage.jsx";
import { RoutinePage } from "./screens/routines/RoutinePage.jsx";
import { RoutinesDesk } from "./screens/routines/RoutinesDesk.jsx";
import { RoutinesList } from "./screens/routines/RoutinesList.jsx";
import { ProgramOverview } from "./screens/routines/Programs.jsx";
import { firstWorkoutDate, syncHealth, useAllSteps } from "./logic/health.js";
import { isNativeApp, readNativeSteps } from "./logic/nativeHealth.js";
import { StatusBar, Style } from "@capacitor/status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { DeskMenu } from "./components/DeskMenu.jsx";
import { PixelIcon, PixelBarbell } from "./components/PixelIcon.jsx";
import { DemoCtx } from "./lib/demoCtx.js";
import { GbaBar } from "./screens/kaiju/KaijuHome.jsx";
import { ShopScreen } from "./screens/shop/ShopScreen.jsx";
import { Modal } from "./components/Modal.jsx";
import { ErrorBoundary } from "./components/ErrorBoundary.jsx";
import { APP_ICONS, applyAppIcon } from "./data/appIcons.js";
import { nowISO, today } from "./lib/format.js";
import { achievementToast, checkAchievements } from "./logic/achievements.js";
import { ensureDraft } from "./logic/draft.js";
import { blankState, loadState } from "./logic/state.js";
import {
  DEFAULT_USER_ID,
  DEMO_USER_ID,
  USERS_KEY,
  defaultUsers,
  liveUsers,
  mergeUsers,
  stateKeyFor,
} from "./logic/users.js";
import { LogScreen } from "./screens/log/LogScreen.jsx";
import { MedalsScreen } from "./screens/medals/MedalsScreen.jsx";
import { BestiaryScreen } from "./screens/kaiju/BestiaryScreen.jsx";
import {
  CollectionScreen,
  StarterScreen,
  TeamScreen,
} from "./screens/kaiju/KaijuHome.jsx";
import { needsStarter } from "./logic/kaiju.js";
import { preloadKaiju } from "./screens/kaiju/KaijuArt.jsx";
import { ExercisesScreen } from "./screens/exercises/ExercisesScreen.jsx";
import { MeScreen } from "./screens/me/MeScreen.jsx";
import { HomeScreen } from "./screens/home/HomeScreen.jsx";
import {
  DeletedNotice,
  PendingDeletion,
} from "./screens/settings/AccountCard.jsx";
import { SettingsScreen } from "./screens/settings/SettingsScreen.jsx";
import { TodayScreen } from "./screens/today/TodayScreen.jsx";
import {
  NewPasswordScreen,
  WelcomeScreen,
} from "./screens/welcome/WelcomeScreen.jsx";
import { SetupScreen } from "./screens/welcome/SetupScreen.jsx";
import {
  DEMO_LOCK_MSG,
  demoLocked,
  sameRoutines,
  setDemoLock,
} from "./logic/demoLock.jsx";
import { CSS } from "./styles/css.js";
import { paletteVars } from "./styles/theme.js";
import {
  CloudError,
  cloudDeleteProfile,
  cloudReadState,
  cloudReadUsers,
  cloudWriteState,
  cloudWriteUsers,
  cloudReady,
  deletionStatus,
  keepAccount,
  endRecovery,
  requestDeletion,
  setPassword,
  signOut,
  useAccount,
  useRecovery,
} from "./sync/cloud.js";
import {
  forgetGitHubSync,
  importFromGitHub,
  oldGitHubSync,
} from "./sync/migrate.js";
import {
  CLOUD_KEY,
  DEFAULT_CLOUD,
  APPEARANCE_SETTINGS,
  LOCAL_ONLY_SETTINGS,
  saveDeviceSettings,
  combinedHash,
  mergeStates,
  stateHash,
  usersHash,
} from "./sync/sync.js";
import { X as XIcon, ChevronLeft } from "./ui/icons.jsx";

const DEMO_MODE_KEY = "liftlog-demo-mode";
// Screens that draw the GBA title bar, which shows the demo banner itself.
const GBA_TABS = [
  "today",
  "home",
  "exercises",
  "exercise",
  "newexercise",
  "me",
  "medals",
  "kaiju",
  "gymdex",
  "log",
  "day",
  "routines",
  "routine",
  "settings",
  "shop",
];

const DESK_NAV = [
  ["home", "Dashboard"],
  ["routines", "Routines"],
  ["exercises", "Exercises"],
  ["medals", "Medals"],
  ["kaiju", "Kaiju"],
  ["shop", "Shop"],
  ["me", "Trainer"],
];
const WIDE_TABS = [
  "home",
  "today",
  "me",
  "medals",
  "gymdex",
  "kaiju",
  "routines",
  "routine",
  "exercises",
];
const NAV_ITEMS = [
  ["exercises", "Exercises", "list"],
  ["kaiju", "Kaiju", "ghost"],
  ["today", "Train", null],
  ["shop", "Shop", "shop"],
  ["me", "Trainer", "trainer"],
];

export function App() {
  let [t, s] = useState(null);
  let route = useRoute();
  let n = route.tab;
  let [l, o] = useState(0);
  let [u, i] = useState("");
  let r = useRef(null);
  let [f, h] = useState(null);
  let c = useRef(null);
  let [p, C] = useState(false);
  let k = useCallback(async (M) => {
    c.current = M;
    h(M);
    try {
      await window.storage.set(USERS_KEY, JSON.stringify(M));
    } catch (P) {
      console.error("Could not save users", P);
    }
  }, []);
  // Warm the sprite cache a moment after start-up, off the critical path.
  useEffect(() => {
    let t = setTimeout(preloadKaiju, 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    (async () => {
      let M = null;
      try {
        let m = await window.storage.get(USERS_KEY);
        if (m && m.value) {
          M = JSON.parse(m.value);
        }
      } catch {
        M = null;
      }
      let P = !M || !Array.isArray(M.users) || !M.users.length;
      if (P) {
        M = {
          v: 1,
          current: DEMO_USER_ID,
          users: defaultUsers(),
        };
      }
      try {
        let m = new URLSearchParams(window.location.search).get("user");
        if (m) {
          let A = liveUsers(M.users).find(
            (B) => B.id === m || B.name.toLowerCase() === m.toLowerCase(),
          );
          if (A) {
            M = {
              ...M,
              current: A.id,
            };
          }
        }
      } catch {}
      if (!liveUsers(M.users).some((m) => m.id === M.current)) {
        M = {
          ...M,
          current: (liveUsers(M.users)[0] || M.users[0]).id,
        };
      }
      let { state } = await loadState(M.current);
      if (P) {
        let m = state.settings && state.settings.appIcon;
        M = {
          ...M,
          users: M.users.map((A) =>
            A.id === DEFAULT_USER_ID && APP_ICONS.some((B) => B.id === m)
              ? {
                  ...A,
                  icon: m,
                }
              : A,
          ),
        };
      }
      c.current = M;
      h(M);
      try {
        await window.storage.set(USERS_KEY, JSON.stringify(M));
      } catch {}
      s(state);
    })();
  }, []);
  useEffect(() => {
    if (!t || !t.uid) {
      return;
    }
    let M = setTimeout(async () => {
      try {
        await window.storage.set(stateKeyFor(t.uid), JSON.stringify(t));
      } catch (P) {
        console.error("Save failed", P);
      }
    }, 400);
    return () => clearTimeout(M);
  }, [t]);
  let v = useCallback(
    (M) =>
      s((P) => {
        let y = M(P);
        if (y && y !== P && demoLocked() && !sameRoutines(P, y)) {
          setTimeout(() => H.current && H.current(DEMO_LOCK_MSG), 0);
          return P;
        }
        return !y || y === P
          ? P
          : (y.uid !== P.uid &&
              (y = {
                ...y,
                uid: P.uid,
              }),
            stateHash(y) === stateHash(P)
              ? y
              : {
                  ...y,
                  updatedAt: nowISO(),
                });
      }),
    [],
  );
  let N = useCallback((M) => {
    i(M);
    clearTimeout(r.current);
    r.current = setTimeout(() => i(""), 2600);
  }, []);
  // A message goes away at the next tap anywhere.
  useEffect(() => {
    if (!u) return;
    let off = () => {
      clearTimeout(r.current);
      i("");
    };
    document.addEventListener("pointerdown", off, true);
    return () => document.removeEventListener("pointerdown", off, true);
  }, [u]);
  // Steps pack achievements re-check when new steps come in.
  let achSteps = useAllSteps(t && t.uid);
  useEffect(() => {
    if (!t || !t.uid || !t.achSeen) {
      return;
    }
    let M = checkAchievements(t, today());
    if (M.state !== t) {
      v((P) => ({
        ...P,
        achSeen: M.state.achSeen,
      }));
      if (M.newly.length) {
        N(achievementToast(M.newly));
      }
    }
  }, [
    t && t.log,
    t && t.weights,
    t && t.workouts,
    t && t.settings && t.settings.profile,
    t && t.settings && t.settings.stepGoal,
    t && t.achSeen,
    achSteps,
  ]);
  let acct = useAccount();
  let recovery = useRecovery();
  // "Try the demo first" on the welcome screen. Cleared on sign-in.
  let [demoMode, setDemoModeRaw] = useState(() => {
    try {
      return localStorage.getItem(DEMO_MODE_KEY) === "1";
    } catch {
      return false;
    }
  });
  let setDemoMode = (on) => {
    setDemoModeRaw(on);
    try {
      if (on) localStorage.setItem(DEMO_MODE_KEY, "1");
      else localStorage.removeItem(DEMO_MODE_KEY);
    } catch {}
  };
  useEffect(() => {
    if (acct) setDemoMode(false);
  }, [acct && acct.id]);
  let [S, w] = useState(DEFAULT_CLOUD);
  let [b, L] = useState(false);
  let [U, F] = useState({
    state: "off",
    at: "",
    msg: "",
  });
  let z = useRef({
    cfg: DEFAULT_CLOUD,
    acct: null,
    S: null,
    busy: false,
    again: false,
    lastHash: "",
    toasted: false,
    boot: false,
    retry: null,
  });
  let H = useRef(null);
  let W = useRef(null);
  let $ = useRef(null);
  H.current = N;
  z.current.cfg = S;
  z.current.S = t;
  z.current.acct = acct;
  useEffect(() => {
    (async () => {
      try {
        let M = await window.storage.get(CLOUD_KEY);
        if (M && M.value) {
          let P = {
            ...DEFAULT_CLOUD,
            ...JSON.parse(M.value),
          };
          z.current.cfg = P;
          z.current.lastHash = P.lastHash || "";
          w(P);
        }
      } catch {}
      L(true);
    })();
  }, []);
  let d = useCallback(async (M) => {
    let P = {
      ...z.current.cfg,
      ...M,
    };
    z.current.cfg = P;
    w(P);
    try {
      await window.storage.set(CLOUD_KEY, JSON.stringify(P));
    } catch (y) {
      console.error("Could not save sync settings", y);
    }
    return P;
  }, []);
  let D = useCallback(async (M) => {
    let P = z.current;
    let y = P.cfg;
    if (!P.acct) {
      return {
        ok: false,
        msg: "Sign in to sync.",
      };
    }
    if (!P.S) {
      return {
        ok: false,
        msg: "The app is still loading.",
      };
    }
    if (typeof navigator < "u" && navigator.onLine === false) {
      F((B) => ({
        ...B,
        state: "offline",
      }));
      return {
        ok: false,
        msg: "You're offline. It will sync when you're back.",
      };
    }
    if (P.busy) {
      P.again = true;
      return {
        ok: false,
        msg: "A sync is already running.",
      };
    }
    P.busy = true;
    clearTimeout(P.retry);
    F((B) => ({
      ...B,
      state: "syncing",
      msg: "",
    }));
    let m = {
      ok: true,
    };
    let A = P.S.uid;
    if (!A) {
      P.busy = false;
      return {
        ok: false,
        msg: "The app is still loading.",
      };
    }
    try {
      let V = null;
      for (let g = 0; ; g++) {
        let O = await cloudReadUsers();
        V = mergeUsers(
          c.current ? c.current.users : defaultUsers(),
          O ? O.users : [],
        );
        // The Demo profile stays on this device.
        let shared = V.filter((u) => u.id !== DEMO_USER_ID);
        if (!O || usersHash(shared) !== usersHash(O.users)) {
          try {
            await cloudWriteUsers(shared, O && O.sha);
          } catch (J) {
            if ((J.status === 409 || J.status === 422) && g < 2) {
              continue;
            }
            throw J;
          }
        }
        break;
      }
      if (c.current && usersHash(V) !== usersHash(c.current.users)) {
        k({
          ...c.current,
          users: V,
        });
      }
      let le = new Set();
      for (let g of V.filter((O) => O.deleted && O.id !== DEFAULT_USER_ID)) {
        if (g.id !== A) {
          try {
            await window.storage.delete(stateKeyFor(g.id));
          } catch {}
        }
        if (!g.rm) {
          try {
            await cloudDeleteProfile(g.id);
            le.add(g.id);
          } catch {}
        }
      }
      if (
        (le.size &&
          c.current &&
          k({
            ...c.current,
            users: c.current.users.map((g) =>
              le.has(g.id)
                ? {
                    ...g,
                    rm: true,
                  }
                : g,
            ),
          }),
        V.some((g) => g.id === A && g.deleted))
      ) {
        P.leave = true;
        F((g) => ({
          ...g,
          state: "ok",
          msg: "",
        }));
        return m;
      }
      if (A === DEMO_USER_ID) {
        F((g) => ({
          ...g,
          state: "ok",
          msg: "",
        }));
        return m;
      }
      let ue = null;
      for (let g = 0; ; g++) {
        let O = await cloudReadState(A);
        let J = {
          ...P.S,
          draft: null,
        };
        if (
          ((ue = O ? mergeStates(J, O.state) : J),
          !O || stateHash(ue) !== stateHash(O.state))
        ) {
          try {
            await cloudWriteState(A, ue, O && O.sha);
          } catch (ne) {
            if ((ne.status === 409 || ne.status === 422) && g < 2) {
              continue;
            }
            throw ne;
          }
        }
        break;
      }
      s((g) => {
        if (g.uid !== A) {
          return g;
        }
        let O = {
          ...mergeStates(
            {
              ...g,
              draft: null,
            },
            ue,
          ),
          uid: A,
        };
        return stateHash(O) === stateHash(g)
          ? g
          : ensureDraft({
              ...O,
              draft: g.draft,
            });
      });
      try {
        await syncHealth(A, firstWorkoutDate(ue));
      } catch {}
      P.lastHash = combinedHash(ue, V);
      P.toasted = false;
      let se = nowISO();
      F({
        state: "ok",
        at: se,
        msg: "",
      });
      d({
        lastAt: se,
        lastHash: P.lastHash,
      });
    } catch (B) {
      m = {
        ok: false,
        msg:
          B instanceof CloudError && B.message
            ? B.message
            : "Couldn't reach the LiftLog server. Check your connection.",
      };
      F((V) => ({
        ...V,
        state: "error",
        msg: m.msg,
      }));
      if (!P.toasted && !M) {
        P.toasted = true;
        H.current("Sync failed. Your data is safe on this device.");
      }
      if (![401, 403, 404].includes(B.status)) {
        P.retry = setTimeout(() => W.current && W.current(false), 60000);
      }
    } finally {
      P.busy = false;
      if (P.leave) {
        P.leave = false;
        setTimeout(() => $.current && $.current(), 0);
      }
      if (P.again) {
        P.again = false;
        setTimeout(() => W.current && W.current(false), 800);
      }
    }
    return m;
  }, []);
  W.current = D;
  let x = useCallback(
    async (M, P = {}) => {
      let y = z.current;
      let m = c.current;
      if (!m || M === m.current || y.switching) {
        return;
      }
      let A = m.users.find((B) => B.id === M && !B.deleted);
      if (A) {
        y.switching = true;
        C(true);
        try {
          let B = y.S;
          let V = y.cfg;
          if (!P.discard && B && B.uid) {
            try {
              await window.storage.set(stateKeyFor(B.uid), JSON.stringify(B));
            } catch (ue) {
              console.error("Save failed", ue);
            }
          }
          if (
            !P.discard &&
            B &&
            y.acct &&
            V.auto &&
            navigator.onLine !== false &&
            combinedHash(B, m.users) !== y.lastHash
          ) {
            await Promise.race([
              W.current(true),
              new Promise((ue) => setTimeout(ue, 7000)),
            ]);
          }
          for (let ue = 0; y.busy && ue < 80; ue++) {
            await new Promise((se) => setTimeout(se, 100));
          }
          let { state, had } = await loadState(M);
          await k({
            ...c.current,
            current: M,
          });
          y.lastHash = "";
          y.S = state;
          s(state);
          N(
            `Switched to ${A.name}.` +
              (!had && y.acct ? " Loading their data." : ""),
          );
          setTimeout(() => {
            if (W.current) {
              W.current(false);
            }
          }, 400);
        } finally {
          y.switching = false;
          C(false);
        }
      }
    },
    [N, k],
  );
  let T = useCallback(
    async (M, P) => {
      let y = c.current;
      let m = (M || "").trim();
      if (!m) {
        return {
          ok: false,
          msg: "Give the user a name.",
        };
      }
      if (
        liveUsers(y.users).some(
          (se) => se.name.toLowerCase() === m.toLowerCase(),
        )
      ) {
        return {
          ok: false,
          msg: "There's already a user with that name.",
        };
      }
      let A =
        "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      let B = nowISO();
      let V = z.current.S;
      let le = {};
      [...APPEARANCE_SETTINGS, ...LOCAL_ONLY_SETTINGS].forEach((se) => {
        if (se !== "appIcon" && V && V.settings[se] !== void 0) {
          le[se] = V.settings[se];
        }
      });
      let Ne = blankState();
      let ue = {
        ...Ne,
        uid: A,
        settings: {
          ...Ne.settings,
          ...le,
        },
        updatedAt: B,
      };
      try {
        await window.storage.set(stateKeyFor(A), JSON.stringify(ue));
      } catch {
        return {
          ok: false,
          msg: "Couldn't save the new user on this device.",
        };
      }
      await k({
        ...y,
        users: [
          ...y.users,
          {
            id: A,
            name: m,
            icon: P || "tape",
            mt: B,
            at: B,
          },
        ],
      });
      return {
        ok: true,
        id: A,
      };
    },
    [k],
  );
  let E = useCallback(
    async (M, P) => {
      let y = c.current;
      let m = liveUsers(y.users).find((B) => B.id === M);
      if (!m) {
        return {
          ok: false,
          msg: "That user doesn't exist.",
        };
      }
      let A = {
        ...m,
        ...P,
      };
      if (P.name !== void 0) {
        if (((A.name = P.name.trim()), !A.name)) {
          return {
            ok: false,
            msg: "Give the user a name.",
          };
        }
        if (
          liveUsers(y.users).some(
            (B) => B.id !== M && B.name.toLowerCase() === A.name.toLowerCase(),
          )
        ) {
          return {
            ok: false,
            msg: "There's already a user with that name.",
          };
        }
      }
      A.mt = nowISO();
      await k({
        ...y,
        users: y.users.map((B) => (B.id === M ? A : B)),
      });
      return {
        ok: true,
      };
    },
    [k],
  );
  let I = useCallback(
    async (M) => {
      let P = c.current;
      let y = P && P.users.find((A) => A.id === M && !A.deleted);
      if (!y) {
        return {
          ok: false,
          msg: "That profile doesn't exist.",
        };
      }
      if (M === DEFAULT_USER_ID) {
        return {
          ok: false,
          msg: "The main profile can't be deleted. Use Reset the app in Your Data to erase its data.",
        };
      }
      let m = P.users.filter((A) => !A.deleted && A.id !== M);
      if (!m.length) {
        return {
          ok: false,
          msg: "There has to be at least one profile.",
        };
      }
      if (z.current.S && z.current.S.uid === M) {
        await x((m.find((A) => A.id === DEFAULT_USER_ID) || m[0]).id, {
          discard: true,
        });
      }
      await k({
        ...c.current,
        users: c.current.users.map((A) =>
          A.id === M
            ? {
                ...A,
                deleted: true,
                mt: nowISO(),
              }
            : A,
        ),
      });
      try {
        await window.storage.delete(stateKeyFor(M));
      } catch {}
      setTimeout(() => {
        if (W.current) {
          W.current(false);
        }
      }, 300);
      return {
        ok: true,
        name: y.name,
      };
    },
    [x, k],
  );
  let Z = useCallback(async () => {
    let M = c.current;
    let P = z.current.S && z.current.S.uid;
    if (!M || !P || !M.users.some((A) => A.id === P && A.deleted)) {
      return;
    }
    let y = liveUsers(M.users);
    let m = y.find((A) => A.id === DEFAULT_USER_ID) || y[0];
    if (m) {
      await x(m.id, {
        discard: true,
      });
      N(`That profile was deleted on another device. Switched to ${m.name}.`);
    }
  }, [x, N]);
  $.current = Z;
  let ae = t && f ? combinedHash(t, f.users) : "";
  useEffect(() => {
    if (!t || !b || !acct || !S.auto || ae === z.current.lastHash) {
      return;
    }
    let M = setTimeout(() => D(false), 4000);
    return () => clearTimeout(M);
  }, [ae, b, acct && acct.id, S.auto]);
  useEffect(() => {
    if (!(!t || !b || z.current.boot)) {
      z.current.boot = true;
      if (acct && S.auto) {
        D(false);
      }
    }
  }, [!!t, b]);
  // Signing in: the first time on this device, move any data from the old
  // GitHub sync into the account, then sync.
  let acctId = acct ? acct.id : "";
  useEffect(() => {
    if (!t || !b) return;
    if (!acctId) {
      F({ state: "off", at: "", msg: "" });
      return;
    }
    let P = z.current;
    (async () => {
      let first = P.cfg.account !== acctId;
      if (first) {
        P.lastHash = "";
        await d({ account: acctId, lastHash: "", lastAt: "" });
      }
      let old = await oldGitHubSync();
      if (old && !P.importing) {
        P.importing = true;
        let uid = P.S && P.S.uid;
        F((x) => ({ ...x, state: "syncing", msg: "" }));
        try {
          let r = await importFromGitHub(old, uid);
          if (r.users.length && c.current)
            await k({
              ...c.current,
              users: mergeUsers(c.current.users, r.users),
            });
          if (r.live)
            s((g) =>
              g.uid !== uid
                ? g
                : ensureDraft({
                    ...mergeStates({ ...g, draft: null }, r.live),
                    uid,
                    draft: g.draft,
                  }),
            );
          await forgetGitHubSync();
          H.current("Your data from GitHub is now in your account.");
        } catch (e) {
          console.error("GitHub import", e);
          H.current(
            "Couldn't copy your data from GitHub. It will try again next time you open LiftLog.",
          );
        } finally {
          P.importing = false;
        }
        setTimeout(() => W.current && W.current(false), 300);
        return;
      }
      // A new device shows the Demo profile; after the first sign-in,
      // open the account's main profile instead.
      if (first && P.S && P.S.uid === DEMO_USER_ID) {
        await W.current(true);
        if (c.current && c.current.current === DEMO_USER_ID)
          await x(DEFAULT_USER_ID);
        return;
      }
      if (P.cfg.auto) W.current(false);
    })();
  }, [acctId, !!t, b]);
  useEffect(() => {
    let M = () => {
      let P = z.current.cfg;
      let y = z.current.S;
      if (!(!z.current.acct || !P.auto || !y)) {
        if (document.visibilityState === "hidden") {
          if (
            !c.current ||
            combinedHash(y, c.current.users) !== z.current.lastHash
          ) {
            W.current(false);
          }
        } else {
          W.current(false);
        }
      }
    };
    document.addEventListener("visibilitychange", M);
    window.addEventListener("online", M);
    return () => {
      document.removeEventListener("visibilitychange", M);
      window.removeEventListener("online", M);
    };
  }, []);
  // iPhone app: read steps from Apple Health on launch and whenever the app
  // comes back to the front, then sync so the website gets them too.
  let healthUid = t && t.uid !== DEMO_USER_ID ? t.uid : null;
  useEffect(() => {
    if (!healthUid || !isNativeApp()) return;
    let go = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        let from = z.current.S ? firstWorkoutDate(z.current.S) : null;
        let changed = await readNativeSteps(healthUid, from);
        let P = z.current.cfg;
        if (changed && z.current.acct) W.current(false);
      } catch (e) {
        console.error("Apple Health", e);
      }
    };
    go();
    document.addEventListener("visibilitychange", go);
    return () => document.removeEventListener("visibilitychange", go);
  }, [healthUid]);
  let be = f ? f.users.find((M) => M.id === f.current) : null;
  // Home Screen / tab icon: its own setting, falling back to the user's icon.
  let j = t
    ? (t.settings && t.settings.appIcon) || (be && be.icon) || "tape"
    : null;
  useEffect(() => {
    if (j) {
      try {
        if (!new URLSearchParams(window.location.search).get("icon")) {
          applyAppIcon(j);
        }
      } catch {}
    }
  }, [j]);
  // Remember this device's look outside any profile, so neither a sync nor
  // switching profiles can change it.
  useEffect(() => {
    if (t) saveDeviceSettings(t.settings);
  }, [t && t.settings.layout, t && t.settings.palette]);
  // The game theme has one look: no dark version.
  let ee = false;
  let te = (t && t.settings.palette) || "forest";
  let desk = !!t && t.settings.layout === "desktop";
  // Desktop shows Settings as a dialog over the page you came from.
  let setModal =
    desk && n === "settings" && isSettingsDialogPage(route.sub || "");
  let closeSettings = () =>
    navigate(lastPageBehindDialog() || hrefFor.tab("home"));
  // New Exercise also opens as a dialog on desktop.
  let exModal = desk && n === "newexercise";
  // So do exercise pages.
  setExerciseDialogs(desk);
  let exPage = desk && n === "exercise";
  let pr =
    setModal || exModal || exPage
      ? parseRoute(lastPageBehindDialog() || "#/home")
      : route;
  if (
    (setModal || exModal || exPage) &&
    ((pr.tab === "settings" && isSettingsDialogPage(pr.sub || "")) ||
      pr.tab === "newexercise" ||
      pr.tab === "exercise")
  )
    pr = parseRoute("#/home");
  let pn = pr.tab;
  let navOn =
    desk && pr.tab === "routine"
      ? "routines"
      : desk && pr.tab === "medals"
        ? "medals"
        : navTabOf(pr);
  let setModalRef = useRef(null);
  useEffect(() => {
    if (!setModal) return;
    let k = (ev) => {
      if (ev.key === "Escape") closeSettings();
    };
    document.addEventListener("keydown", k);
    let prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [setModal]);
  useEffect(() => {
    if (setModal && setModalRef.current) setModalRef.current.scrollTop = 0;
  }, [setModal, route.sub]);
  // On the desktop layout, opening the app lands on Home.
  let landed = useRef(false);
  useEffect(() => {
    if (!t || landed.current) return;
    landed.current = true;
    if (
      desk &&
      ["", "#", "#/", "#/today", "#/me", "#/log"].includes(location.hash)
    )
      navigate("#/home", { replace: true });
  }, [t]);
  let me = paletteVars(te, ee);
  useEffect(() => {
    let M = me["--paper"] || (ee ? "#0F1512" : "#EDF0ED");
    document.documentElement.style.background = M;
    document.body.style.background = M;
    let P = document.querySelector('meta[name="theme-color"]');
    if (P) {
      P.setAttribute("content", M);
    }
    // iPhone app: dark status-bar text on light themes and the reverse.
    if (isNativeApp())
      StatusBar.setStyle({ style: ee ? Style.Dark : Style.Light }).catch(
        () => {},
      );
  }, [ee, te]);
  let cloud = cloudReady();
  setDemoLock(cloud && !acct && !!t && t.uid === DEMO_USER_ID);
  // An account waiting to be deleted: whoever signs in to it is asked first
  // whether to keep it.
  let [delOn, setDelOn] = useState(null);
  let [goneOn, setGoneOn] = useState(null); // just deleted: the erase date
  useEffect(() => {
    setDelOn(null);
    if (!acctId) return;
    let live = true;
    let check = async () => {
      if (document.visibilityState === "hidden") return;
      let r = await deletionStatus();
      if (live && r.ok) setDelOn(r.on);
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", check);
    };
  }, [acctId]);
  // Sign out or delete the account: this device keeps nothing of it, so the
  // next person to sign in here starts clean.
  let leave = async (del) => {
    if (del) {
      // The account is kept for 30 days, so it has to hold everything that's
      // on this device before this device is cleared.
      for (let n = 0; z.current.busy && n < 100; n++)
        await new Promise((ok) => setTimeout(ok, 100));
      let saved = await W.current(true);
      if (!saved.ok)
        return {
          ok: false,
          msg: "Nothing was deleted: your latest data couldn't be saved to your account first. Check your connection and try again.",
        };
      let r = await requestDeletion();
      if (!r.ok) return r;
      del = r;
      await signOut();
    } else {
      if (z.current.acct && navigator.onLine !== false)
        await Promise.race([
          W.current(true),
          new Promise((ok) => setTimeout(ok, 7000)),
        ]);
      await signOut();
    }
    let users = (c.current && c.current.users) || [];
    for (let u of users)
      if (u.id !== DEMO_USER_ID) {
        try {
          await window.storage.delete(stateKeyFor(u.id));
          localStorage.removeItem("liftlog-health-v1-" + u.id);
        } catch {}
      }
    await d({ account: "", lastAt: "", lastHash: "" });
    z.current.lastHash = "";
    await k({ v: 1, current: DEMO_USER_ID, users: defaultUsers() });
    let { state } = await loadState(DEMO_USER_ID);
    z.current.S = state;
    s(state);
    setDemoMode(false);
    navigate(hrefFor.tab(desk ? "home" : "today"));
    if (del) setGoneOn(del.on);
    return { ok: true };
  };
  if (t && cloud && acct === undefined)
    return (
      <div className="ll">
        <style>{CSS}</style>
      </div>
    );
  if (t && cloud && acct && recovery)
    return (
      <div className="ll">
        <style>{CSS}</style>
        <NewPasswordScreen
          onSave={async (pw) => {
            let r = await setPassword(pw);
            if (r.ok) {
              endRecovery();
              N("Your new password is saved.");
            }
            return r;
          }}
        />
      </div>
    );
  if (t && cloud && acct === null && !demoMode)
    return (
      <div className="ll">
        <style>{CSS}</style>
        <WelcomeScreen
          onDemo={async () => {
            setDemoMode(true);
            if (c.current && c.current.current !== DEMO_USER_ID)
              await x(DEMO_USER_ID);
            navigate(hrefFor.tab(desk ? "home" : "today"));
          }}
        />
        {goneOn && (
          <DeletedNotice on={goneOn} onClose={() => setGoneOn(null)} />
        )}
      </div>
    );
  if (t && acct && delOn)
    return (
      <div className={"ll gba-app" + (desk ? " desk" : "")} style={me}>
        <style>{CSS}</style>
        <PendingDeletion
          on={delOn}
          onKeep={async () => {
            let r = await keepAccount();
            if (r.ok) {
              setDelOn(null);
              N("Welcome back. Your account is safe.");
            }
            return r;
          }}
          onLeave={() => leave(false)}
        />
      </div>
    );
  // A new account: ask for a name, body stats and experience first. Waits
  // for the first sync, so an account that already has data never sees it.
  if (
    t &&
    acct &&
    S.lastAt &&
    t.uid !== DEMO_USER_ID &&
    !t.settings.setupDone &&
    !t.log.length &&
    be &&
    be.name === "Me"
  )
    return (
      <div
        className={"ll" + (ee ? " dark" : "") + (desk ? " desk" : "")}
        style={me}
      >
        <style>{CSS}</style>
        <SetupScreen
          onDone={async ({ name, profile, goals }) => {
            await E(be.id, { name });
            v((st) => ({
              ...st,
              settings: {
                ...st.settings,
                setupDone: true,
                goals,
                profile: { ...(st.settings.profile || {}), ...profile },
              },
            }));
            navigate(hrefFor.tab(desk ? "home" : "today"));
            N(`Welcome, ${name}.`);
          }}
        />
      </div>
    );
  return t ? (
    <DemoCtx.Provider
      value={{
        demo: !!(cloud && !acct && demoMode),
        signIn: () => setDemoMode(false),
        desk,
      }}
    >
      <div
        className={"ll gba-app" + (ee ? " dark" : "") + (desk ? " desk" : "")}
        style={me}
      >
        <style>{CSS}</style>
        {desk && (
          <header className="topbar">
            <div className="topbar-in">
              <a
                className="topbar-logo"
                href="#/home"
                onClick={(ev) => {
                  ev.preventDefault();
                  navigate("#/home");
                }}
              >
                LIFTLOG
              </a>
              <nav className="topbar-nav" aria-label="Sections">
                {DESK_NAV.map(([M, P]) => (
                  <a
                    key={M}
                    href={hrefFor.tab(M)}
                    className={"topb" + (navOn === M ? " on" : "")}
                    aria-current={navOn === M ? "page" : void 0}
                    onClick={(ev) => {
                      ev.preventDefault();
                      navigate(hrefFor.tab(M));
                      if (window.scrollTo) window.scrollTo(0, 0);
                    }}
                  >
                    {P}
                  </a>
                ))}
              </nav>
              <DeskMenu
                S={t}
                user={be}
                users={1}
                openSlug={n === "settings" ? route.sub || "" : null}
              />
            </div>
          </header>
        )}
        <main
          className={"page" + (desk && WIDE_TABS.includes(pn) ? " wide" : "")}
        >
          {cloud && !acct && demoMode && !GBA_TABS.includes(pn) && (
            <div className="demo-bar" role="status">
              <span>
                <b>You're trying the demo.</b> Sign in to start your own log.
              </span>
              <button className="btn sm" onClick={() => setDemoMode(false)}>
                Sign In
              </button>
            </div>
          )}
          <ErrorBoundary
            key={
              pn +
              (pn === "log" ? "" : pr.sub || "") +
              (pn === "settings" ? l : "")
            }
          >
            {pn === "today" && (
              <TodayScreen S={t} update={v} notify={N} userName="" />
            )}
            {pn === "home" && (
              <HomeScreen
                S={t}
                dark={ee}
                update={v}
                notify={N}
                U={{
                  users: liveUsers(f.users),
                  current: f.current,
                  switchTo: x,
                  busy: p,
                }}
              />
            )}
            {pn === "exercises" && <ExercisesScreen S={t} update={v} />}
            {pn === "me" && (
              <MeScreen
                sub={pr.sub}
                S={t}
                dark={ee}
                update={v}
                notify={N}
                U={{
                  users: liveUsers(f.users),
                  current: f.current,
                  switchTo: x,
                  busy: p,
                }}
              />
            )}
            {pn === "medals" && <MedalsScreen S={t} update={v} tier={pr.sub} />}
            {pn === "kaiju" &&
              t.kaiju &&
              (needsStarter(t.kaiju) ? (
                <StarterScreen S={t} update={v} notify={N} />
              ) : pr.sub === "collection" || pr.sub === "pick" ? (
                <CollectionScreen
                  key={pr.sub + (pr.extra || "")}
                  S={t}
                  update={v}
                  notify={N}
                  pick={pr.sub === "pick"}
                  only={pr.sub === "collection" ? pr.extra : null}
                />
              ) : pr.sub ? (
                <BestiaryScreen S={t} mine={pr.sub} update={v} notify={N} />
              ) : (
                <TeamScreen S={t} update={v} notify={N} />
              ))}
            {pn === "gymdex" && (
              <BestiaryScreen S={t} id={pr.sub} update={v} notify={N} />
            )}
            {pn === "shop" && <ShopScreen S={t} />}
            {pn === "log" && (
              <LogScreen S={t} update={v} dark={ee} month={pr.sub} />
            )}
            {pn === "day" && (
              <DayPage date={pr.sub} S={t} update={v} notify={N} />
            )}
            {desk && (pn === "routine" || pn === "routines") && (
              <RoutinesDesk
                slug={pn === "routine" ? pr.sub : null}
                overview={pn === "routines" && pr.sub === "overview"}
                S={t}
                update={v}
                notify={N}
              />
            )}
            {!desk && pn === "routines" && pr.sub !== "overview" && (
              <div className="kj-gba me-gba set-gba">
                <GbaBar
                  title="ROUTINES"
                  onBack={() => goBack(hrefFor.settings())}
                />
                <RoutinesList S={t} update={v} notify={N} />
              </div>
            )}
            {!desk && pn === "routines" && pr.sub === "overview" && (
              <div className="kj-gba me-gba set-gba">
                <GbaBar
                  title="PROGRAM"
                  onBack={() => goBack(hrefFor.settings("programs"))}
                />
                <ProgramOverview S={t} />
              </div>
            )}
            {!desk && pn === "routine" && (
              <RoutinePage slug={pr.sub} S={t} update={v} notify={N} />
            )}
            {pn === "newexercise" && (
              <NewExercisePage
                routineSlug={pr.sub}
                S={t}
                update={v}
                notify={N}
              />
            )}
            {exModal && (
              <Modal title="New Exercise" onClose={closeSettings}>
                <NewExercisePage
                  routineSlug={route.sub}
                  S={t}
                  update={v}
                  notify={N}
                  modal
                  onClose={closeSettings}
                />
              </Modal>
            )}
            {pn === "exercise" && (
              <ExercisePage
                slug={pr.sub}
                S={t}
                update={v}
                notify={N}
                dark={ee}
              />
            )}
            {exPage && (
              <ExercisePage
                key={route.sub}
                slug={route.sub}
                S={t}
                update={v}
                notify={N}
                dark={ee}
                onClose={closeSettings}
              />
            )}
            {pn === "settings" && (
              <SettingsScreen
                key={l}
                page={pr.sub}
                S={t}
                update={v}
                notify={N}
                U={{
                  users: liveUsers(f.users),
                  current: f.current,
                  switchTo: x,
                  add: T,
                  edit: E,
                  remove: I,
                  busy: p,
                }}
                sync={{ ...S, on: !!acct }}
                saveSync={d}
                syncState={U}
                runSync={D}
                leave={leave}
                signIn={() => setDemoMode(false)}
              />
            )}
          </ErrorBoundary>
        </main>
        {setModal && (
          <div
            className="set-modal-bg"
            onMouseDown={(ev) => {
              if (ev.target === ev.currentTarget) closeSettings();
            }}
          >
            <div
              className="set-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Settings"
              ref={setModalRef}
            >
              <button
                className="set-modal-x iconbtn"
                aria-label="Close settings"
                onClick={closeSettings}
              >
                <XIcon size={20} aria-hidden="true" />
              </button>
              <ErrorBoundary key={"settings" + (route.sub || "") + l}>
                <SettingsScreen
                  key={l}
                  page={route.sub}
                  modal
                  onClose={closeSettings}
                  S={t}
                  update={v}
                  notify={N}
                  U={{
                    users: liveUsers(f.users),
                    current: f.current,
                    switchTo: x,
                    add: T,
                    edit: E,
                    remove: I,
                    busy: p,
                  }}
                  sync={{ ...S, on: !!acct }}
                  saveSync={d}
                  syncState={U}
                  runSync={D}
                  leave={leave}
                  signIn={() => setDemoMode(false)}
                />
              </ErrorBoundary>
            </div>
          </div>
        )}
        {u && (
          <div className="toast" role="status">
            {u}
          </div>
        )}
        {!desk && (
          <nav className="nav" aria-label="Sections">
            {NAV_ITEMS.map(([M, P, Icon]) => (
              <button
                key={M}
                className={
                  "navb" +
                  (navOn === M ? " on" : "") +
                  (M === "today" ? " nav-today" : "")
                }
                aria-current={navOn === M ? "page" : void 0}
                onClick={() => {
                  navigate(hrefFor.tab(M));
                  if (window.scrollTo) {
                    window.scrollTo(0, 0);
                  }
                }}
              >
                {Icon ? (
                  <React.Fragment>
                    <PixelIcon name={Icon} px={3} />
                    <span>{P}</span>
                  </React.Fragment>
                ) : (
                  <React.Fragment>
                    <span className="nav-disc">
                      <PixelBarbell width={26} />
                    </span>
                    <span>{P}</span>
                  </React.Fragment>
                )}
              </button>
            ))}
          </nav>
        )}
      </div>
    </DemoCtx.Provider>
  ) : (
    <div className="ll">
      <style>{CSS}</style>
      <p className="loading">Loading your log...</p>
    </div>
  );
}
