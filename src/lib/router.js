// Hash-based routes, so refresh and the back gesture keep your place.
//
//   #/                      Today
//   #/exercises             Exercise list
//   #/medals                Medals
//   #/kaiju                 Your kaiju team; #/kaiju/collection, #/kaiju/pick,
//                           #/kaiju/<key> one of yours (e.g. #/kaiju/pudgemallow),
//                           #/kaiju/collection/<form> only that form
//   #/gymdex                Gymdex (every form); #/gymdex/strugoo one form
//                           (old #/bestiary links still work)
//   #/log                   Log (this month)
//   #/log/2026-10           Log, calendar on October 2026
//   #/log/2026-10-12        One day
//   #/me                    Me
//   #/settings              Settings menu (opened from Me)
//   #/settings/routines     A settings category or page
//   #/exercise/leg-press    One exercise
import { useEffect, useState } from "react";

export const TABS = [
  "today",
  "home",
  "exercises",
  "medals",
  "gymdex",
  "kaiju",
  "routines",
  "log",
  "shop",
  "me",
  "settings",
];

export function slugify(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseRoute(hash) {
  let parts = (hash || "")
    .replace(/^#\/?/, "")
    .split("/")
    .filter(Boolean)
    .map((p) => decodeURIComponent(p));
  let [head, sub, extra] = parts;
  if (head === "exercise" && sub) return { tab: "exercise", sub };
  if (head === "routine" && sub) return { tab: "routine", sub };
  if (head === "exercises" && sub === "new")
    return { tab: "newexercise", sub: extra || null };
  if (head === "progress") return { tab: "me", sub: null };
  if (head === "bestiary") return { tab: "gymdex", sub: sub || null };
  if (head === "settings" && sub === "exercises")
    return { tab: "exercises", sub: null };
  if (head === "log" && sub && /^\d{4}-\d{2}-\d{2}$/.test(sub))
    return { tab: "day", sub };
  if (TABS.includes(head))
    return { tab: head, sub: sub || null, extra: extra || null };
  return { tab: "today", sub: null };
}

// Which bottom-bar tab is lit for a route.
export const navTabOf = (route) =>
  route.tab === "exercise" || route.tab === "newexercise"
    ? "exercises"
    : route.tab === "routine"
      ? "me"
      : route.tab === "day" || route.tab === "log"
        ? "me"
        : route.tab === "settings"
          ? "me"
          : route.tab === "gymdex"
            ? "kaiju"
            : route.tab === "medals"
              ? "me"
              : route.tab;

export const hrefFor = {
  tab: (tab) => (tab === "today" ? "#/" : "#/" + tab),
  exercise: (name) => "#/exercise/" + slugify(name),
  routine: (name) => "#/routine/" + slugify(name),
  newExercise: (routine) =>
    "#/exercises/new" + (routine ? "/" + slugify(routine) : ""),
  day: (date) => "#/log/" + date,
  month: (ym) => "#/log/" + ym,
  settings: (slug) => "#/settings" + (slug ? "/" + slug : ""),
};

export function navigate(href, { replace = false } = {}) {
  if (window.location.hash === href) return;
  if (replace) {
    keepScroll = true;
    window.history.replaceState(null, "", href);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = href;
  }
}

// Go back within the app if this session has moved between pages,
// otherwise go to a sensible parent page (e.g. after opening a link).
// Remembered for the browser tab, so it survives a refresh.
const MOVED_KEY = "liftlog-moved";
const movedInApp = () => {
  try {
    return sessionStorage.getItem(MOVED_KEY) === "1";
  } catch {
    return false;
  }
};
let keepScroll = false;
// Last page outside Settings, so the menu button can toggle back to it.
const isSettings = (h) => /^#\/settings(\/|$)/.test(h || "");
let lastOutside = isSettings(window.location.hash) ? "" : window.location.hash;
export const lastPageOutsideSettings = () => lastOutside;
// Settings pages (not the Settings list or its sections) open as a dialog on
// desktop; this is the page shown behind that dialog.
const SETTINGS_LISTS = ["", "account", "training", "data-and-sync", "app"];
export const isSettingsDialogPage = (sub) =>
  !SETTINGS_LISTS.includes(sub || "");
// Desktop shows exercise pages as dialogs too.
let dialogExercises = false;
export const setExerciseDialogs = (on) => {
  dialogExercises = on;
};
const isDialogHash = (h) => {
  if (/^#\/exercises\/new(\/|$)/.test(h || "")) return true;
  if (/^#\/exercise\/[^/]/.test(h || "") && dialogExercises) return true;
  let m = /^#\/settings(?:\/([^/?#]*))?/.exec(h || "");
  return !!m && isSettingsDialogPage(m[1] || "");
};
let lastBehind = isDialogHash(window.location.hash) ? "" : window.location.hash;
// Checked when asked: on a refresh the page loads before desktop mode turns
// exercise pages into dialogs, so the remembered page can be the dialog.
export const lastPageBehindDialog = () =>
  isDialogHash(lastBehind) ? "" : lastBehind;
let prevHash = window.location.hash;
export function goBack(fallback) {
  if (movedInApp()) window.history.back();
  else navigate(fallback);
}

export function useRoute() {
  let [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    let on = () => {
      try {
        sessionStorage.setItem(MOVED_KEY, "1");
      } catch {}
      if (!isSettings(window.location.hash)) lastOutside = window.location.hash;
      let h = window.location.hash;
      // Opening, switching or closing a dialog keeps the page behind it
      // where it was.
      let dialog =
        isDialogHash(h) || (isDialogHash(prevHash) && h === lastBehind);
      prevHash = h;
      if (!isDialogHash(h)) lastBehind = h;
      setRoute(parseRoute(h));
      if (!keepScroll && !dialog && window.scrollTo) window.scrollTo(0, 0);
      keepScroll = false;
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
