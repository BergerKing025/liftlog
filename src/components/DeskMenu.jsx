import { SHOW_PLANS } from "../logic/plan.js";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { appIconSvg, svgDataUrl } from "../data/appIcons.js";
import { computeAchievements } from "../logic/achievements.js";
import { computeMedals } from "../logic/medals.js";
import { today } from "../lib/format.js";
import { hrefFor, navigate } from "../lib/router.js";

// Desktop account menu, opened from the avatar in the top bar.
// Each item opens the Settings dialog on that page.
const SETTINGS_ITEMS = [
  ["appearance", "Appearance"],
  ["goals", "Goals"],
  ["equipment", "Equipment and Rest"],
  ["vacations", "Vacations"],
  ["apple-health", "Apple Health"],
  ["your-data", "Your Data"],
  ["how-it-works", "How It Works"],
  ["danger-zone", "Danger Zone"],
];

export function DeskMenu({ S: t, user, users, openSlug }) {
  let [open, setOpen] = useState(false);
  let wrap = useRef(null);
  useEffect(() => {
    if (!open) return;
    let down = (ev) => {
      if (wrap.current && !wrap.current.contains(ev.target)) setOpen(false);
    };
    let key = (ev) => {
      if (ev.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  let hrefOf = (slug) =>
    slug === "routines" ? "#/routines" : hrefFor.settings(slug);
  let go = (slug) => (ev) => {
    ev.preventDefault();
    setOpen(false);
    navigate(hrefOf(slug));
  };
  let icon = svgDataUrl(appIconSvg((user && user.icon) || "tape"));
  let name = (user && user.name) || "Me";
  let item = (slug, label, cls) => (
    <a
      key={slug}
      className={
        "dm-item" + (cls ? " " + cls : "") + (openSlug === slug ? " on" : "")
      }
      href={hrefOf(slug)}
      onClick={go(slug)}
    >
      {label}
    </a>
  );
  return (
    <div className="dm" ref={wrap}>
      <button
        className={"dm-btn" + (open ? " open" : "")}
        aria-label="Account and settings"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(!open)}
      >
        <img src={icon} alt="" width="36" height="36" />
      </button>
      {open && (
        <div className="dm-panel" role="menu">
          <Head t={t} icon={icon} name={name} />
          <div className="dm-sec">
            {item("profile", "Profile")}
            {item("account-sync", "Account and Sync")}
            {SHOW_PLANS && item("subscription", "Subscription")}
            <div className="dm-label">Settings</div>
            <div className="dm-sub">
              {SETTINGS_ITEMS.map(([s, l]) => item(s, l))}
            </div>
          </div>
          <div className="dm-foot">
            <a href={hrefFor.settings()} onClick={go("")}>
              All Settings
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function Head({ t, icon, name }) {
  let n = today();
  let stats = useMemo(() => {
    let ach = computeAchievements(t, n);
    let medals = computeMedals(t).filter((m) => m.level > 0).length;
    return {
      got: ach.filter((a) => a.unlocked).length,
      all: ach.length,
      medals,
    };
  }, [t, n]);
  return (
    <div className="dm-head">
      <img src={icon} alt="" width="64" height="64" />
      <div className="dm-head-t">
        <b className="disp">{name}</b>
        <div className="dm-stats">
          <span>{`${stats.medals} Medals`}</span>
          <span>{`${stats.got}/${stats.all} Achievements`}</span>
        </div>
      </div>
    </div>
  );
}
