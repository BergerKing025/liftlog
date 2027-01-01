import { GSelect } from "../../components/PixelSelect.jsx";
import { GbaBar } from "../kaiju/KaijuHome.jsx";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { NumberInput } from "../../components/inputs.jsx";
import {
  TAPE_COLORS,
  WEIGHT_LOOKS,
  WeightBadge,
} from "../../components/WeightBadge.jsx";
import {
  APP_VERSION,
  DEFAULT_WEEKLY_SET_GOALS,
  SET_GOAL_PRESETS,
  MUSCLES,
} from "../../constants.js";
import {
  APP_ICONS,
  appIconSvg,
  applyAppIcon,
  svgDataUrl,
} from "../../data/appIcons.js";
import { seedState } from "../../data/seed.js";
import {
  daysBetween,
  fmtNum,
  formatLongDate,
  formatShortDate,
  nowISO,
  today,
} from "../../lib/format.js";
import { ensureDraft } from "../../logic/draft.js";
import { exportTSV, parseImport } from "../../logic/importExport.js";
import { computeBaselines, getProfile } from "../../logic/medals.js";
import {
  allExerciseNames,
  deleteExercise,
  exerciseUsage,
} from "../../logic/exercises.js";
import { isValidVacation, weekStartDay } from "../../logic/schedule.js";
import { blankState, loadState, newId } from "../../logic/state.js";
import {
  DEFAULT_USER_ID,
  DEMO_USER_ID,
  stateSummary,
} from "../../logic/users.js";
import { PALETTES, paletteSwatches } from "../../styles/theme.js";
import { hrefFor, navigate } from "../../lib/router.js";

// Settings pages and categories, as they appear in the address bar.
const SETTINGS_SLUGS = {
  profile: "profile",
  subscription: "subscription",
  health: "apple-health",
  look: "appearance",
  plan: "routines",
  goals: "goals",
  equip: "equipment",
  vacations: "vacations",
  sync: "account-sync",
  data: "your-data",
  rules: "how-it-works",
  danger: "danger-zone",
};
const settingsSlug = (id) => (id ? SETTINGS_SLUGS[id] || null : null);
// Old addresses (category pages, GitHub Sync, Users) still lead somewhere.
const OLD_SLUGS = {
  "set-goals": "goals",
  "github-sync": "account-sync",
  users: "profile",
};
const settingsPageFromSlug = (slug) =>
  Object.keys(SETTINGS_SLUGS).find(
    (k) => SETTINGS_SLUGS[k] === (OLD_SLUGS[slug] || slug),
  ) || null;
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Sparkles,
  Upload,
} from "../../ui/icons.jsx";
import { Confetti } from "../today/Confetti.jsx";
import {
  AccountCard,
  DeleteAccountCard,
  PasswordCard,
  syncLine,
} from "./AccountCard.jsx";
import { SubscriptionPage } from "./SubscriptionPage.jsx";
import { useAccount } from "../../sync/cloud.js";
import {
  trialInfo,
  PRICE_LIFETIME,
  PRICE_MONTHLY,
  SHOW_PLANS,
} from "../../logic/plan.js";
import { programName } from "../../logic/programs.js";
import { HealthImportCard } from "./HealthImportCard.jsx";
import { isNativeApp } from "../../logic/nativeHealth.js";
import { firstWorkoutDate, stepGoalOf } from "../../logic/health.js";
import { RoutinesList } from "../routines/RoutinesList.jsx";
import { Stepper } from "../../components/controls.jsx";

export function SettingsScreen({
  page,
  S: t,
  update,
  notify,
  U: a,
  sync,
  saveSync,
  syncState,
  runSync,
  modal,
  leave,
  signIn,
}) {
  let acct = useAccount();
  // In the dialog the page title shows above the cards, so a first card
  // titled the same (Profile, Danger Zone, …) drops its own heading.
  let titleRef = useRef(null);
  useEffect(() => {
    let h = titleRef.current;
    if (!h) return;
    let next = h.parentElement && h.parentElement.querySelector(".card h2");
    if (next && next.textContent.trim() === h.textContent.trim())
      next.classList.add("dup-title");
  });
  let [r, f] = useState(() => ({
    start: today(),
    end: today(),
  }));
  let [h, c] = useState(null);
  let [p, C] = useState(null);
  let [delEx, setDelEx] = useState(null);
  let [k, v] = useState(false);
  let [N, S] = useState("");
  let [L, U] = useState("");
  let [F, z] = useState(false);
  let [H, W] = useState("");
  let [$, d] = useState("");
  let [D, x] = useState(null);
  let [addOpen, setAddOpen] = useState(false);
  let meUser = a.users.find((g) => g.id === a.current) || a.users[0];
  let [nameDraft, setNameDraft] = useState(meUser.name);
  useEffect(() => {
    setNameDraft(meUser.name);
  }, [meUser.id, meUser.name]);
  let [I, Z] = useState({
    name: "",
    icon: "tape",
  });
  let ae = useRef(null);
  let Q = settingsPageFromSlug(page);
  if (Q === "subscription" && !SHOW_PLANS) Q = null;
  let de = (g) => navigate(hrefFor.settings(settingsSlug(g)));
  let be = (g) => {
    de(g);
    if (window.scrollTo) {
      window.scrollTo(0, 0);
    }
  };
  let j = {
    profile: "Profile",
    subscription: "Subscription",
    health: "Apple Health",
    danger: "Danger Zone",
    vacations: "Vacations",
    look: "Appearance",
    equip: "Equipment and Rest",
    plan: "Routines",
    sync: "Account and Sync",
    goals: "Goals",
    rules: "How It Works",
    data: "Your Data",
  };
  let desk = t.settings.layout === "desktop";
  let goalsNow = t.settings.goals || DEFAULT_WEEKLY_SET_GOALS;
  let goalPreset =
    Object.keys(SET_GOAL_PRESETS).find((k) =>
      Object.entries(SET_GOAL_PRESETS[k]).every(
        ([m, [lo, hi]]) =>
          goalsNow[m] && goalsNow[m][0] === lo && goalsNow[m][1] === hi,
      ),
    ) || "Custom";
  let prof = getProfile(t);
  let ht = prof.heightIn
    ? ` · ${Math.floor(prof.heightIn / 12)}′${Math.round(prof.heightIn % 12)}″`
    : "";
  let pal = PALETTES.find((g) => g.id === (t.settings.palette || "forest"));
  // The Settings home: grouped rows, each with a short summary.
  let X = [
    {
      title: "Account",
      rows: [
        ...(acct && SHOW_PLANS ? [["subscription", "Free trial"]] : []),
        [
          "profile",
          `${prof.sex === "female" ? "Female" : "Male"}${prof.ageSet ? " · " + prof.age : ""}${ht}`,
        ],
      ],
    },
    {
      title: "Training",
      rows: [
        ...(desk ? [] : [["plan", programName(t)]]),
        ["goals", goalPreset],
        ["equip", ""],
        ["vacations", ""],
      ],
    },
    {
      title: "App",
      rows: [
        ["look", pal ? pal.label : ""],
        ["health", ""],
        ["data", "Export, Import"],
        ["rules", ""],
      ],
    },
    { title: "", rows: [["danger", ""]] },
  ];
  let te = null;
  let me = null;
  let M = "Settings";
  let P = (
    <p className="muted small version">
      {"LiftLog "}
      {APP_VERSION}
    </p>
  );
  let y = getProfile(t);
  let curAppIcon = t.settings.appIcon || (meUser && meUser.icon) || "tape";
  let m = (g) =>
    update((O) => ({
      ...O,
      settings: {
        ...O.settings,
        profile: {
          sex: "male",
          ...((O.settings && O.settings.profile) || {}),
          ...g,
        },
      },
    }));
  let A = () =>
    y.weightAuto
      ? m(
          y.weightFrom
            ? { weightAuto: false, weight: Math.round(y.weight) }
            : { weightAuto: false },
        )
      : m({
          weightAuto: true,
        });
  let V = useMemo(() => exportTSV(t.log), [t.log]);
  let le = (g, O) => {
    let J = parseFloat(g);
    return isNaN(J) ? O : J;
  };
  let Ne = () =>
    sync && sync.on && sync.auto
      ? (saveSync({
          auto: false,
        }),
        " Auto-sync is now off so your account's copy is not changed.")
      : "";
  let ue = async () => {
    try {
      await navigator.clipboard.writeText(V);
      notify("Workout history copied.");
    } catch {
      if (ae.current) {
        ae.current.select();
        try {
          document.execCommand("copy");
          notify("Workout history copied.");
        } catch {
          notify("Select the text and copy it manually.");
        }
      }
    }
  };
  let se = () => {
    let g = parseImport(N);
    if (!g.length) {
      notify(
        "Nothing to import. Paste workout history with a date, exercise, and reps and weight for each set.",
      );
      return;
    }
    let O = new Set(t.log.map((ne) => ne.date + "|" + ne.ex));
    let J = [];
    if (
      (g.forEach((ne) => {
        let Be = ne.date + "|" + ne.ex;
        if (!O.has(Be)) {
          O.add(Be);
          J.push(ne);
        }
      }),
      !J.length)
    ) {
      notify(`Nothing new. All ${g.length} entries are already in the app.`);
      return;
    }
    update((ne) => {
      let Be = new Set(ne.log.map((we) => we.date + "|" + we.ex));
      let q = [];
      J.forEach((we, K) => {
        let Ue = we.date + "|" + we.ex;
        if (!Be.has(Ue)) {
          Be.add(Ue);
          q.push({
            id: newId(K),
            ...we,
            mt: nowISO(),
          });
        }
      });
      let he = {
        ...ne,
        log: [...ne.log, ...q],
      };
      he.baselines = computeBaselines(he);
      return ensureDraft(he);
    });
    S("");
    notify(
      `Added ${J.length} ${J.length === 1 ? "entry" : "entries"}. ${g.length - J.length} already in the app ${g.length - J.length === 1 ? "was" : "were"} skipped.`,
    );
  };
  let barTitle = (
    Q === null ? "Settings" : te ? te.title : j[Q] || "Settings"
  ).toUpperCase();
  let barBack = () =>
    Q === null
      ? navigate(hrefFor.tab(t.settings.layout === "desktop" ? "home" : "me"))
      : te
        ? be(null)
        : be(me);
  return (
    <div className={"kj-gba me-gba set-gba" + (modal ? " in-modal" : "")}>
      {!modal && <GbaBar title={barTitle} onBack={barBack} />}
      {Q === null ? (
        <React.Fragment>
          {!modal && (
            <button
              className="back"
              onClick={() =>
                navigate(
                  hrefFor.tab(t.settings.layout === "desktop" ? "home" : "me"),
                )
              }
            >
              <ChevronLeft size={20} aria-hidden="true" />
              {t.settings.layout === "desktop" ? "Dashboard" : "Me"}
            </button>
          )}
          <h1 className="sr-only">Settings</h1>
          <h2 className="disp cat-title" aria-hidden="true">
            Settings
          </h2>
          {acct ? (
            <button className="set-acct" onClick={() => be("sync")}>
              <img src={svgDataUrl(appIconSvg(curAppIcon))} alt="" />
              <span className="set-acct-t">
                <span className="set-acct-n">{meUser.name}</span>
                <span className="set-acct-e">{acct.email}</span>
                {(() => {
                  let st = syncLine(sync, syncState);
                  return (
                    <span className={"set-acct-s" + (st.bad ? " bad" : "")}>
                      {st.text}
                    </span>
                  );
                })()}
              </span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          ) : (
            <button className="set-acct" onClick={() => be("sync")}>
              <img src={svgDataUrl(appIconSvg(curAppIcon))} alt="" />
              <span className="set-acct-t">
                <span className="set-acct-n">Demo</span>
                <span className="set-acct-e">
                  Sign in to start your own log
                </span>
              </span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          )}
          {acct && SHOW_PLANS && (
            <button className="set-trial" onClick={() => be("subscription")}>
              <span className="set-trial-t">
                <b>
                  {(() => {
                    let n = trialInfo(acct).left;
                    return `Free trial: ${n} ${n === 1 ? "day" : "days"} left`;
                  })()}
                </b>
                <span>
                  {`Keep everything for ${PRICE_MONTHLY} a month or ${PRICE_LIFETIME} once.`}
                </span>
              </span>
              <span className="set-trial-cta">See Plans</span>
            </button>
          )}
          {X.map((grp, gi) => (
            <section className="set-grp" key={gi}>
              {grp.title && <h2 className="set-grp-h">{grp.title}</h2>}
              <nav className="menu" aria-label={grp.title || j[grp.rows[0][0]]}>
                {grp.rows.map(([id, v]) => (
                  <button
                    key={id}
                    className={"menurow" + (id === "danger" ? " danger" : "")}
                    onClick={() => be(id)}
                  >
                    <span className="menu-t">{j[id]}</span>
                    {v && <span className="menu-v">{v}</span>}
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                ))}
              </nav>
            </section>
          ))}
        </React.Fragment>
      ) : te ? (
        <React.Fragment>
          <button className="back" onClick={() => be(null)}>
            <ChevronLeft size={20} aria-hidden="true" />
            Settings
          </button>
          <h1 className="sr-only">{te.title}</h1>
          <h2 className="disp cat-title" aria-hidden="true">
            {te.title}
          </h2>
          <nav className="menu" aria-label={te.title}>
            {te.pages.map((g) => (
              <button key={g} className="menurow" onClick={() => be(g)}>
                <span className="menu-text">
                  <span className="menu-t">{j[g]}</span>
                </span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            ))}
          </nav>
        </React.Fragment>
      ) : (
        <React.Fragment>
          {modal ? (
            <h1 className="disp cat-title" ref={titleRef}>
              {j[Q]}
            </h1>
          ) : (
            <React.Fragment>
              <button className="back" onClick={() => be(me)}>
                <ChevronLeft size={20} aria-hidden="true" />
                {M}
              </button>
              <h1 className="sr-only">{j[Q]}</h1>
            </React.Fragment>
          )}
        </React.Fragment>
      )}
      {Q === "vacations" &&
        (() => {
          let g = today();
          let O = [...(t.vacations || [])]
            .filter(isValidVacation)
            .sort((q, he) =>
              q.start < he.start ? 1 : q.start > he.start ? -1 : 0,
            );
          let J = (q) => daysBetween(q.start, q.end) + 1;
          let ne = () => {
            if (
              !/^\d{4}-\d{2}-\d{2}$/.test(r.start) ||
              !/^\d{4}-\d{2}-\d{2}$/.test(r.end)
            ) {
              notify("Pick a start and an end date.");
              return;
            }
            if (r.end < r.start) {
              notify("The end date can't be before the start date.");
              return;
            }
            if (daysBetween(r.start, r.end) + 1 > 366) {
              notify("A vacation can be up to a year long.");
              return;
            }
            update((q) => ({
              ...q,
              vacations: [
                ...(q.vacations || []),
                {
                  id: newId(),
                  start: r.start,
                  end: r.end,
                  mt: nowISO(),
                },
              ],
            }));
            notify("Vacation added.");
          };
          let Be = (q) => {
            if (h !== q) {
              c(q);
              return;
            }
            update((he) => ({
              ...he,
              vacations: (he.vacations || []).filter((we) => we.id !== q),
              deleted: [
                ...(he.deleted || []),
                {
                  id: q,
                  at: nowISO(),
                },
              ],
            }));
            c(null);
          };
          return (
            <section className="card">
              <h2 className="disp">Vacations</h2>
              <p className="muted small">
                {
                  "Mark the days you can't train. Vacation days never break a streak, and every vacation restarts your deload timers, so you aren't nagged for an easier week right after a break. You can add days that have already passed too."
                }
              </p>
              <div className="vacform">
                <label className="field">
                  From
                  <input
                    type="date"
                    className="inp"
                    value={r.start}
                    onChange={(q) =>
                      f({
                        ...r,
                        start: q.target.value,
                        end: r.end < q.target.value ? q.target.value : r.end,
                      })
                    }
                  />
                </label>
                <label className="field">
                  To
                  <input
                    type="date"
                    className="inp"
                    value={r.end}
                    min={r.start}
                    onChange={(q) =>
                      f({
                        ...r,
                        end: q.target.value,
                      })
                    }
                  />
                </label>
                <button className="btn" onClick={ne}>
                  Add vacation
                </button>
              </div>
              {O.length === 0 ? (
                <p className="muted small">No vacations yet.</p>
              ) : (
                O.map((q) => {
                  let he = J(q);
                  let we =
                    q.end < g ? "Past" : q.start > g ? "Upcoming" : "On now";
                  return (
                    <div className="vacrow" key={q.id}>
                      <div>
                        <div className="strong">
                          {q.start === q.end
                            ? formatLongDate(q.start)
                            : `${formatLongDate(q.start)} to ${formatLongDate(q.end)}`}
                        </div>
                        <div className="small muted">
                          {he} {he === 1 ? "day" : "days"}
                          {", "}
                          {we}
                        </div>
                      </div>
                      <button className="btn ghost sm" onClick={() => Be(q.id)}>
                        {h === q.id ? "Tap again to remove" : "Remove"}
                      </button>
                    </div>
                  );
                })
              )}
            </section>
          );
        })()}
      {Q === "danger" &&
        (() => {
          let g = a.users.find((K) => K.id === DEFAULT_USER_ID);
          let O = a.users.filter(
            (K) => K.id !== DEFAULT_USER_ID && K.id !== DEMO_USER_ID,
          );
          let J = !!sync.on;
          let ne = async (K) => {
            C({
              id: K.id,
              name: K.name,
              st: null,
              facts: null,
              ok: false,
              typed: "",
              backup: "",
            });
            try {
              let Ue = K.id === t.uid ? t : (await loadState(K.id)).state;
              C((Pe) =>
                Pe && Pe.id === K.id
                  ? {
                      ...Pe,
                      st: Ue,
                      facts: stateSummary(Ue),
                    }
                  : Pe,
              );
            } catch {
              C((Pe) =>
                Pe && Pe.id === K.id
                  ? {
                      ...Pe,
                      facts: {
                        error: true,
                      },
                    }
                  : Pe,
              );
            }
          };
          let Be = async () => {
            if (!p || !p.st) {
              return;
            }
            let K = JSON.stringify({
              app: "LiftLog",
              v: 2,
              saved: today(),
              state: {
                ...p.st,
                draft: null,
              },
            });
            try {
              await navigator.clipboard.writeText(K);
              notify(`Backup of ${p.name} copied.`);
            } catch {
              C((Pe) => ({
                ...Pe,
                backup: K,
              }));
              notify("Select the text below and copy it.");
            }
          };
          let q =
            !!p && p.typed.trim().toLowerCase() === p.name.trim().toLowerCase();
          let he = async () => {
            if (!p || !p.ok || !q || k) {
              return;
            }
            v(true);
            let K = await a.remove(p.id);
            v(false);
            if (K.ok) {
              notify(`Deleted ${p.name}.`);
              C(null);
            } else {
              notify(K.msg);
            }
          };
          let we = (K) =>
            K
              ? K.error
                ? "Couldn't read its data, but it would still be deleted."
                : K.entries === 0 && K.weighIns === 0
                  ? "Nothing has been logged in it yet."
                  : `${K.workouts} workout ${K.workouts === 1 ? "day" : "days"}${K.runs ? `, ${K.runs} ${K.runs === 1 ? "run" : "runs"}` : ""} and ${K.weighIns} ${K.weighIns === 1 ? "weigh-in" : "weigh-ins"}${K.first ? `, from ${formatLongDate(K.first)} to ${formatLongDate(K.last)}` : ""}.`
              : "Checking what is in it...";
          return (
            <section className="card dz-card">
              <h2 className="disp">Danger Zone</h2>
              <p className="small">
                {
                  "These actions can't be undone. Nothing here happens until you confirm it more than once."
                }
              </p>
              <h3 className="disp dz-h">Delete an Exercise</h3>
              <p className="muted small">
                Erases the exercise and all of its logged sessions, notes and
                medals, and removes it from every routine. To keep its history,
                just remove it from your routines instead.
              </p>
              <label className="field">
                Exercise
                <GSelect
                  className="inp"
                  value={delEx ? delEx.name : ""}
                  onChange={(e) =>
                    setDelEx(
                      e.target.value
                        ? { name: e.target.value, ok: false }
                        : null,
                    )
                  }
                >
                  <option value="">Choose an exercise</option>
                  {allExerciseNames(t).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </GSelect>
              </label>
              {delEx &&
                (() => {
                  let use = exerciseUsage(t, delEx.name);
                  return (
                    <div
                      className="dz-confirm"
                      role="group"
                      aria-label={`Confirm deleting ${delEx.name}`}
                    >
                      <p className="small strong">This permanently erases:</p>
                      <p className="small">
                        {use.sessions
                          ? `${use.sessions} logged ${use.sessions === 1 ? "session" : "sessions"} (${use.sets} sets), from ${formatLongDate(use.first)} to ${formatLongDate(use.last)}.`
                          : "Nothing has been logged for it yet."}
                        {use.routines.length
                          ? ` It is in ${use.routines.join(", ")}.`
                          : ""}
                      </p>
                      <label className="chk small dz-ack">
                        <input
                          type="checkbox"
                          checked={delEx.ok}
                          onChange={(e) =>
                            setDelEx({ ...delEx, ok: e.target.checked })
                          }
                        />
                        {`I understand that ${delEx.name} and its history will be permanently deleted.`}
                      </label>
                      <div className="row">
                        <button
                          className="btn ghost"
                          onClick={() => setDelEx(null)}
                        >
                          Cancel
                        </button>
                        <button
                          className="btn danger-solid"
                          disabled={!delEx.ok}
                          onClick={() => {
                            update((st) => deleteExercise(st, delEx.name));
                            notify(`Deleted ${delEx.name}.`);
                            setDelEx(null);
                          }}
                        >
                          {`Delete ${delEx.name} forever`}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              {O.length > 0 && (
                <React.Fragment>
                  <h3 className="disp dz-h">Delete a Profile</h3>
                  <p className="muted small">
                    Deleting a profile permanently erases everything in it:
                    workouts, runs, weigh-ins, routines, goals, vacations,
                    medals and achievements. If you only want to stop using it
                    for a while, switch to another user instead and leave it
                    alone.
                  </p>
                  {O.length === 0 ? (
                    <p className="small">
                      There are no other profiles to delete.
                    </p>
                  ) : (
                    O.map((K) => (
                      <div className="userrow" key={K.id}>
                        <img
                          src={svgDataUrl(appIconSvg(K.icon))}
                          alt=""
                          width="44"
                          height="44"
                        />
                        <div className="grow nm">
                          <span className="strong">{K.name}</span>
                          {K.id === a.current && (
                            <span className="small muted">Current user</span>
                          )}
                        </div>
                        <button
                          className="btn sm ghost danger"
                          disabled={a.busy || k}
                          onClick={() => ne(K)}
                          aria-label={`Delete ${K.name}`}
                        >
                          Delete...
                        </button>
                      </div>
                    ))
                  )}
                  {g && (
                    <p className="muted small">
                      {g.name}
                      {" is the main profile and can't be deleted."}
                    </p>
                  )}
                </React.Fragment>
              )}
              {p && (
                <div
                  className="dz-confirm"
                  role="group"
                  aria-label={`Confirm deleting ${p.name}`}
                >
                  <h3 className="disp">
                    {"Delete "}
                    {p.name}
                    {"?"}
                  </h3>
                  <p className="small strong">This permanently erases:</p>
                  <p className="small">{we(p.facts)}</p>
                  <ul className="rules small">
                    <li>
                      {"It can't be undone, and the app can't bring it back."}
                    </li>
                    <li>
                      {p.name}
                      {
                        "'s routines, goals, settings, medals and achievements go with it."
                      }
                    </li>
                    {J ? (
                      <li>
                        It is removed from your other devices, and its data is
                        deleted from your account, the next time they sync.
                      </li>
                    ) : (
                      <li>
                        You aren't signed in, so this only affects this device.
                        A copy on another device would stay there.
                      </li>
                    )}
                    <li>
                      To get it back later, add a user with the same name and
                      paste a backup into Your Data, Restore from a Backup.
                    </li>
                  </ul>
                  <button
                    className="btn sm ghost"
                    disabled={!p.st}
                    onClick={Be}
                  >
                    <Download size={16} aria-hidden="true" />
                    {" Copy a backup of "}
                    {p.name}
                    {" first"}
                  </button>
                  {p.backup && (
                    <textarea
                      className="inp ta"
                      readOnly={true}
                      value={p.backup}
                      aria-label={`Backup text for ${p.name}`}
                    />
                  )}
                  <label className="chk small dz-ack">
                    <input
                      type="checkbox"
                      checked={p.ok}
                      onChange={(K) =>
                        C({
                          ...p,
                          ok: K.target.checked,
                        })
                      }
                    />
                    {"I understand that "}
                    {p.name}
                    {"'s data will be permanently deleted."}
                  </label>
                  <label className="field">
                    <span>
                      {"Type "}
                      <span className="strong">{p.name}</span>
                      {" to confirm"}
                    </span>
                    <input
                      className="inp"
                      value={p.typed}
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      onChange={(K) =>
                        C({
                          ...p,
                          typed: K.target.value,
                        })
                      }
                      aria-label={`Type ${p.name} to confirm`}
                    />
                  </label>
                  <div className="row">
                    <button
                      className="btn ghost"
                      onClick={() => C(null)}
                      disabled={k}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn danger-solid"
                      disabled={!p.ok || !q || k}
                      onClick={he}
                    >
                      {k ? "Deleting..." : `Delete ${p.name} forever`}
                    </button>
                  </div>
                </div>
              )}
            </section>
          );
        })()}
      {Q === "profile" && (
        <React.Fragment>
          <section className="card">
            <h2 className="disp">Profile</h2>
            <label className="field">
              Name
              <input
                className="inp"
                maxLength={24}
                value={nameDraft}
                onChange={(O) => setNameDraft(O.target.value)}
                onBlur={async () => {
                  let O = nameDraft.trim();
                  if (!O || O === meUser.name) {
                    setNameDraft(meUser.name);
                    return;
                  }
                  let K = await a.edit(meUser.id, {
                    name: O,
                    icon: meUser.icon,
                  });
                  if (!K.ok) {
                    notify(K.msg);
                    setNameDraft(meUser.name);
                  }
                }}
              />
            </label>
            <div className="field">
              <span>Icon</span>
              <div className="icons" role="group" aria-label="User icon">
                {APP_ICONS.map((O) => (
                  <button
                    key={O.id}
                    className={"iconopt" + (meUser.icon === O.id ? " on" : "")}
                    aria-pressed={meUser.icon === O.id}
                    onClick={async () => {
                      let K = await a.edit(meUser.id, {
                        name: meUser.name,
                        icon: O.id,
                      });
                      if (!K.ok) notify(K.msg);
                    }}
                  >
                    <img
                      src={svgDataUrl(O.svg)}
                      alt=""
                      width="48"
                      height="48"
                    />
                    <span className="small strong">{O.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <span>Sex</span>
              <div className="seg" role="group" aria-label="Sex">
                {[
                  ["male", "Male"],
                  ["female", "Female"],
                ].map(([g, O]) => (
                  <button
                    key={g}
                    className={"segb" + (y.sex === g ? " on" : "")}
                    aria-pressed={y.sex === g}
                    onClick={() =>
                      m({
                        sex: g,
                      })
                    }
                  >
                    {O}
                  </button>
                ))}
              </div>
            </div>
            <div className="hw-row">
              <label className="field age-field">
                <span>Age</span>
                <NumberInput
                  className="inp w"
                  min={10}
                  max={100}
                  value={y.ageSet ? y.age : ""}
                  onCommit={(g) =>
                    m({
                      age: g,
                    })
                  }
                />
              </label>
              <div className="field">
                <span>Height</span>
                <div className="row height-row">
                  <NumberInput
                    className="inp w"
                    min={3}
                    max={8}
                    aria-label="Height, feet"
                    value={y.heightIn ? Math.floor(y.heightIn / 12) : ""}
                    onCommit={(g) =>
                      m({
                        heightIn: g * 12 + (y.heightIn ? y.heightIn % 12 : 0),
                      })
                    }
                  />
                  <span className="muted small">ft</span>
                  <NumberInput
                    className="inp w"
                    min={0}
                    max={11.5}
                    inputMode="decimal"
                    aria-label="Height, inches"
                    value={y.heightIn ? y.heightIn % 12 : ""}
                    onCommit={(g) =>
                      m({
                        heightIn:
                          (y.heightIn ? Math.floor(y.heightIn / 12) : 5) * 12 +
                          g,
                      })
                    }
                  />
                  <span className="muted small">in</span>
                </div>
              </div>
              <label className="field">
                <span>Weight (lb)</span>
                <NumberInput
                  className="inp w bw-inp"
                  inputMode="decimal"
                  min={60}
                  max={500}
                  value={y.weightSet ? y.weight : ""}
                  disabled={!!y.weightFrom}
                  onCommit={(g) =>
                    m({
                      weight: g,
                    })
                  }
                />
              </label>
            </div>
            <label className="chk small">
              <input type="checkbox" checked={y.weightAuto} onChange={A} />
              Always use my latest weigh-in
            </label>
          </section>
          <section className="card">
            <h2 className="disp">Calendar</h2>
            <p className="muted small">
              Which day your weeks begin on. This sets your weekly workout goal,
              your streaks, the weekly chart and the calendar. Your history is
              not changed, it is just grouped differently.
            </p>
            <div className="seg" role="group" aria-label="Week starts on">
              {[
                [0, "Sunday"],
                [1, "Monday"],
              ].map(([g, O]) => (
                <button
                  key={g}
                  className={"segb" + (weekStartDay(t) === g ? " on" : "")}
                  aria-pressed={weekStartDay(t) === g}
                  onClick={() =>
                    update((J) => ({
                      ...J,
                      settings: {
                        ...J.settings,
                        weekStart: g,
                      },
                    }))
                  }
                >
                  {O}
                </button>
              ))}
            </div>
          </section>
        </React.Fragment>
      )}
      {Q === "users" && (
        <React.Fragment>
          <section className="card">
            <h2 className="disp">Users</h2>
            {a.users.map((g) => (
              <div className="userrow" key={g.id}>
                <img
                  src={svgDataUrl(appIconSvg(g.icon))}
                  alt=""
                  width="44"
                  height="44"
                />
                <div className="grow nm">
                  <span className="strong">{g.name}</span>
                </div>
                {g.id === a.current ? (
                  <span className="small muted">Current</span>
                ) : (
                  <button
                    className="btn sm"
                    disabled={a.busy}
                    onClick={() => a.switchTo(g.id)}
                  >
                    Switch
                  </button>
                )}
              </div>
            ))}
          </section>
          <section className="card">
            <button
              className="btn ghost adduser-toggle"
              aria-expanded={addOpen}
              onClick={() => setAddOpen(!addOpen)}
            >
              Add New User
              {addOpen ? (
                <ChevronUp size={18} aria-hidden="true" />
              ) : (
                <ChevronDown size={18} aria-hidden="true" />
              )}
            </button>
            {addOpen && (
              <div className="stack adduser-body">
                <label className="field">
                  Name
                  <input
                    className="inp"
                    maxLength={24}
                    value={I.name}
                    onChange={(g) =>
                      Z({
                        ...I,
                        name: g.target.value,
                      })
                    }
                  />
                </label>
                <div className="field">
                  <span>Icon</span>
                  <div
                    className="icons"
                    role="group"
                    aria-label="New user icon"
                  >
                    {APP_ICONS.map((g) => (
                      <button
                        key={g.id}
                        className={"iconopt" + (I.icon === g.id ? " on" : "")}
                        aria-pressed={I.icon === g.id}
                        onClick={() =>
                          Z({
                            ...I,
                            icon: g.id,
                          })
                        }
                      >
                        <img
                          src={svgDataUrl(g.svg)}
                          alt=""
                          width="48"
                          height="48"
                        />
                        <span className="small strong">{g.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  className="btn"
                  disabled={a.busy}
                  onClick={async () => {
                    let g = await a.add(I.name, I.icon);
                    if (!g.ok) {
                      notify(g.msg);
                      return;
                    }
                    let O = I.name.trim();
                    Z({
                      name: "",
                      icon: "tape",
                    });
                    setAddOpen(false);
                    await a.switchTo(g.id);
                    notify(`${O} added. You're now logging as ${O}.`);
                  }}
                >
                  Add User
                </button>
              </div>
            )}
          </section>
        </React.Fragment>
      )}
      {Q === "look" && (
        <React.Fragment>
          <section className="card">
            <h2 className="disp">Layout</h2>
            <div className="seg" role="group" aria-label="Layout">
              {[
                ["mobile", "Mobile"],
                ["desktop", "Desktop"],
              ].map(([g, O]) => (
                <button
                  key={g}
                  className={
                    "segb" +
                    ((t.settings.layout || "mobile") === g ? " on" : "")
                  }
                  aria-pressed={(t.settings.layout || "mobile") === g}
                  onClick={() =>
                    update((J) => ({
                      ...J,
                      settings: { ...J.settings, layout: g },
                    }))
                  }
                >
                  {O}
                </button>
              ))}
            </div>
          </section>
          <section className="card">
            <h2 className="disp">Theme</h2>
            <div className="seg" role="group" aria-label="Theme">
              {[
                ["light", "Light"],
                ["dark", "Dark"],
                ["system", "Match My Device"],
              ].map(([g, O]) => (
                <button
                  key={g}
                  className={
                    "segb" + ((t.settings.theme || "system") === g ? " on" : "")
                  }
                  aria-pressed={(t.settings.theme || "system") === g}
                  onClick={() =>
                    update((J) => ({
                      ...J,
                      settings: {
                        ...J.settings,
                        theme: g,
                      },
                    }))
                  }
                >
                  {O}
                </button>
              ))}
            </div>
          </section>
          <section className="card">
            <h2 className="disp">Color Palette</h2>
            <p className="muted small">
              Pick a color scheme. It works with Light, Dark, or Match My Device
              above. Each swatch shows the light and dark versions.
            </p>
            <div className="pals" role="group" aria-label="Color palette">
              {PALETTES.map((g) => {
                let O = (t.settings.palette || "forest") === g.id;
                return (
                  <button
                    key={g.id}
                    className={"pal" + (O ? " on" : "")}
                    aria-pressed={O}
                    onClick={() =>
                      update((J) => ({
                        ...J,
                        settings: {
                          ...J.settings,
                          palette: g.id,
                        },
                      }))
                    }
                  >
                    <span className="pal-sw" aria-hidden="true">
                      {paletteSwatches(g).map((J, ne) => (
                        <i
                          key={ne}
                          style={{
                            background: J,
                          }}
                        />
                      ))}
                    </span>
                    <span className="small strong">{g.label}</span>
                    <span className="small muted">{g.blurb}</span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="card">
            <h2 className="disp">Weight Look</h2>
            <p className="muted small">
              How the target weight shows on each exercise. Tap one to try it.
            </p>
            <div className="looks">
              {WEIGHT_LOOKS.map((g) => (
                <button
                  key={g.id}
                  className={
                    "look" +
                    ((t.settings.weightLook || "plain") === g.id ? " on" : "")
                  }
                  aria-pressed={(t.settings.weightLook || "plain") === g.id}
                  onClick={() =>
                    update((O) => ({
                      ...O,
                      settings: {
                        ...O.settings,
                        weightLook: g.id,
                      },
                    }))
                  }
                >
                  <span className="look-prev">
                    <WeightBadge
                      weight={145}
                      look={g.id}
                      color={t.settings.tapeColor}
                    />
                  </span>
                  <span className="small strong">{g.label}</span>
                </button>
              ))}
            </div>
            {(t.settings.weightLook || "plain") === "tape" && (
              <div className="swatches" role="group" aria-label="Tape color">
                {TAPE_COLORS.map(([g, O]) => (
                  <button
                    key={O}
                    className={
                      "swatch" +
                      ((t.settings.tapeColor || "#F4C20D") === O ? " on" : "")
                    }
                    style={{
                      background: O,
                    }}
                    aria-label={g}
                    aria-pressed={(t.settings.tapeColor || "#F4C20D") === O}
                    onClick={() =>
                      update((J) => ({
                        ...J,
                        settings: {
                          ...J.settings,
                          tapeColor: O,
                        },
                      }))
                    }
                  />
                ))}
              </div>
            )}
          </section>
          <section className="card">
            <h2 className="disp">Celebrations</h2>
            <label className="chk small">
              <input
                type="checkbox"
                checked={t.settings.confetti !== false}
                onChange={() =>
                  update((g) => ({
                    ...g,
                    settings: {
                      ...g.settings,
                      confetti: g.settings.confetti === false,
                    },
                  }))
                }
              />
              Confetti when you finish a workout
            </label>
            <p className="muted small">
              A small burst after every workout, and a bigger one when you set a
              personal best or earn a medal. It stays off if your phone is set
              to reduce motion.
            </p>
            <button
              className="btn sm ghost"
              onClick={() =>
                x((g) => ({
                  id: (g ? g.id : 0) + 1,
                  count: 70,
                }))
              }
            >
              <Sparkles size={16} aria-hidden="true" />
              {" Try it"}
            </button>
            {D && <Confetti key={D.id} count={D.count} />}
          </section>
          {t.settings.layout !== "desktop" && (
            <section className="card">
              <h2 className="disp">App Icon</h2>
              <p className="muted small">
                The icon you get when you add LiftLog to the Home Screen. Your
                profile picture is set in Profile.
              </p>
              <div className="icons" role="group" aria-label="App icon">
                {APP_ICONS.map((g) => (
                  <button
                    key={g.id}
                    className={"iconopt" + (curAppIcon === g.id ? " on" : "")}
                    aria-pressed={curAppIcon === g.id}
                    onClick={() => {
                      update((O) => ({
                        ...O,
                        settings: { ...O.settings, appIcon: g.id },
                      }));
                      applyAppIcon(g.id);
                      d("");
                    }}
                  >
                    <img
                      src={svgDataUrl(g.svg)}
                      alt=""
                      width="64"
                      height="64"
                    />
                    <span className="small strong">{g.label}</span>
                  </button>
                ))}
              </div>
              <details className="small">
                <summary>How to Change the Home Screen Icon</summary>
                <p className="muted">
                  {
                    "iPhone only reads an app's icon when it is added to the Home Screen, so a new icon means adding LiftLog again."
                  }
                </p>
                <ol className="steps">
                  <li>Copy a Full Backup in Your Data and keep it.</li>
                  <li>Tap Copy Icon Link below and paste it into Safari.</li>
                  <li>Tap Share, then Add to Home Screen.</li>
                  <li>
                    Open the new icon and use Restore from Backup in Your Data.
                  </li>
                  <li>Delete the old LiftLog icon.</li>
                  <li>
                    {"The link also opens LiftLog as "}
                    {
                      (a.users.find((g) => g.id === a.current) || a.users[0])
                        .name
                    }
                    {", so you can add a separate icon for each user."}
                  </li>
                </ol>
                <button
                  className="btn sm"
                  onClick={async () => {
                    let g =
                      a.users.find((J) => J.id === a.current) || a.users[0];
                    let O = `${window.location.origin}${window.location.pathname}?icon=${g.icon || "tape"}&user=${encodeURIComponent(g.id)}`;
                    try {
                      await navigator.clipboard.writeText(O);
                      notify("Icon link copied.");
                      d("");
                    } catch {
                      d(O);
                      notify("Select the link below and copy it.");
                    }
                  }}
                >
                  Copy Icon Link
                </button>
                {$ && (
                  <input
                    className="inp"
                    readOnly={true}
                    value={$}
                    aria-label="Icon link"
                    style={{
                      marginTop: 8,
                    }}
                    onFocus={(g) => g.target.select()}
                  />
                )}
              </details>
            </section>
          )}
        </React.Fragment>
      )}
      {Q === "equip" && (
        <section className="card">
          <label className="field">
            Heaviest dumbbell you own (lb)
            <NumberInput
              className="inp w"
              inputMode="decimal"
              min={0}
              max={500}
              value={t.settings.maxDumbbell}
              onCommit={(g) =>
                update((O) =>
                  ensureDraft({
                    ...O,
                    settings: {
                      ...O.settings,
                      maxDumbbell: g,
                    },
                  }),
                )
              }
            />
          </label>
          <p className="muted small">
            When a dumbbell lift would need more than this, its weight stays put
            and it shows the Max Dumbbell tag.
          </p>
          <DumbbellRack
            rack={t.settings.dumbbells || []}
            max={t.settings.maxDumbbell}
            onChange={(list) =>
              update((O) =>
                ensureDraft({
                  ...O,
                  settings: { ...O.settings, dumbbells: list },
                }),
              )
            }
          />
          <div className="switchrow">
            <button
              className={"switch" + (t.settings.restOn === true ? " on" : "")}
              role="switch"
              aria-checked={t.settings.restOn === true}
              onClick={() =>
                update((g) => ({
                  ...g,
                  settings: {
                    ...g.settings,
                    restOn: g.settings.restOn !== true,
                  },
                }))
              }
            >
              <span className="knob" />{" "}
              <span className="small">
                {"Rest Timer "}
                {t.settings.restOn === true ? "On" : "Off"}
              </span>
            </button>
          </div>
          {t.settings.restOn === true && (
            <label className="field">
              Rest length (seconds)
              <NumberInput
                className="inp w"
                inputMode="numeric"
                min={0}
                max={3600}
                value={t.settings.rest}
                onCommit={(g) =>
                  update((O) => ({
                    ...O,
                    settings: {
                      ...O.settings,
                      rest: g,
                    },
                  }))
                }
              />
            </label>
          )}
          <p className="muted small">
            {t.settings.restOn === true
              ? "A countdown starts each time you finish a set."
              : "No countdown will start when you finish a set."}
          </p>
        </section>
      )}
      {Q === "plan" && <RoutinesList S={t} update={update} notify={notify} />}
      {Q === "sync" && (
        <AccountCard
          leave={leave}
          signIn={signIn}
          sync={sync}
          saveSync={saveSync}
          syncState={syncState}
          runSync={runSync}
          notify={notify}
          isDemo={t.uid === DEMO_USER_ID}
        />
      )}
      {Q === "subscription" && SHOW_PLANS && (
        <SubscriptionPage notify={notify} />
      )}
      {Q === "health" && !(sync.on || isNativeApp()) && (
        <section className="card">
          <h2 className="disp">Apple Health</h2>
          <p className="muted small">
            Sign in to bring in your daily steps from Apple Health with an
            iPhone Shortcut.
          </p>
        </section>
      )}
      {Q === "health" && (sync.on || isNativeApp()) && (
        <HealthImportCard
          synced={!!sync.on}
          uid={t.uid}
          first={firstWorkoutDate(t)}
          runSync={runSync}
          notify={notify}
        />
      )}
      {Q === "sync" && <PasswordCard notify={notify} />}
      {Q === "sync" && <DeleteAccountCard leave={leave} notify={notify} />}
      {Q === "goals" && (
        <React.Fragment>
          <section className="card">
            <h2 className="disp">Workouts</h2>
            <div className="goal-wk">
              <span>Workouts per week</span>
              <Stepper
                label="Workouts per week"
                hideLabel
                value={t.settings.weeklyGoal || 3}
                min={1}
                max={7}
                onChange={(v) =>
                  update((q) => ({
                    ...q,
                    settings: { ...q.settings, weeklyGoal: v },
                  }))
                }
              />
            </div>
          </section>
          <section className="card">
            <h2 className="disp">Steps</h2>
            <div className="goal-wk">
              <span>Steps per day</span>
              <Stepper
                label="Steps per day"
                hideLabel
                value={stepGoalOf(t)}
                min={1000}
                max={30000}
                step={500}
                show={(v) => v.toLocaleString("en-US")}
                onChange={(v) =>
                  update((q) => ({
                    ...q,
                    settings: { ...q.settings, stepGoal: v },
                  }))
                }
              />
            </div>
          </section>
          <section className="card">
            <h2 className="disp">Sets per Muscle</h2>
            <p className="muted small">
              A set counts as 1 for the main muscle and half for each helper.
            </p>
            <div className="goalrow goalhead small muted">
              <span className="grow" />
              <span className="gcol">From</span>
              <span className="gcol">To</span>
            </div>
            {MUSCLES.map((g) => {
              let O = (t.settings.goals || DEFAULT_WEEKLY_SET_GOALS)[g] ||
                DEFAULT_WEEKLY_SET_GOALS[g] || [0, 0];
              let J = (ne, Be) =>
                update((q) => {
                  let he = {
                    ...(q.settings.goals || DEFAULT_WEEKLY_SET_GOALS),
                  };
                  let we = [
                    ...(he[g] || DEFAULT_WEEKLY_SET_GOALS[g] || [0, 0]),
                  ];
                  we[ne] = le(Be, we[ne]);
                  he[g] = we;
                  return {
                    ...q,
                    settings: {
                      ...q.settings,
                      goals: he,
                    },
                  };
                });
              return (
                <div className="goalrow" key={g}>
                  <span className="strong grow">{g}</span>
                  <NumberInput
                    className="inp mini"
                    min={0}
                    max={99}
                    value={O[0]}
                    aria-label={g + " from"}
                    onCommit={(ne) => J(0, ne)}
                  />
                  <span className="muted goaldash">to</span>
                  <NumberInput
                    className="inp mini"
                    min={0}
                    max={99}
                    value={O[1]}
                    aria-label={g + " to"}
                    onCommit={(ne) => J(1, ne)}
                  />
                </div>
              );
            })}
            <GoalPresets
              goals={t.settings.goals || DEFAULT_WEEKLY_SET_GOALS}
              onPick={(preset) =>
                update((g) => ({
                  ...g,
                  settings: {
                    ...g.settings,
                    goals: {
                      ...(g.settings.goals || DEFAULT_WEEKLY_SET_GOALS),
                      ...JSON.parse(JSON.stringify(preset)),
                    },
                  },
                }))
              }
            />
          </section>
        </React.Fragment>
      )}
      {Q === "rules" && (
        <React.Fragment>
          <section className="card">
            <h2 className="disp">Logging a Workout</h2>
            <ul className="rules small">
              <li>
                {
                  "Today shows the next routine in your rotation. Tap another routine to switch."
                }
              </li>
              <li>
                {
                  "Type your reps and tap the check to log a set. Last time's sets show underneath."
                }
              </li>
              <li>
                {"More on an exercise adds a set or a note, or skips it."}
              </li>
              <li>
                {
                  "A card turns green when every set is done, and gold when you hit your goal on every set at one weight."
                }
              </li>
              <li>
                {
                  "Finish Workout saves it and shows new bests, medals and what changes next time."
                }
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="disp">How the Weight Is Chosen</h2>
            <ul className="rules small">
              <li>
                {
                  "Hit your rep goal on every set and the weight goes up by the exercise's jump (Add Weight). Otherwise it stays while you build reps."
                }
              </li>
              <li>
                {
                  "Averaging under 7 reps two sessions in a row: about 10% lighter (Back Off). Back after a month or more off a lift: a little lighter (Ease Back In)."
                }
              </li>
              <li>
                {
                  "Freeze an exercise in Routines to keep its weight where it is."
                }
              </li>
              <li>
                {
                  "Deload Week makes everything about 10% lighter with one fewer set."
                }
              </li>
              <li>
                {
                  "Timed exercises work the same way, with seconds instead of reps. Set one to Time and weight, like a farmer carry, and it adds time up to a max, then adds weight and starts the time over."
                }
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="disp">Medals and Achievements</h2>
            <ul className="rules small">
              <li>
                {
                  "Each exercise earns Bronze to Platinum for sets, volume and max weight. Max weight compares your estimated one-rep max with strength standards for your profile."
                }
              </li>
              <li>
                {y.ageSet && y.weightSet
                  ? `Strength standards use the sex, age and body weight in Profile. Right now that's a ${y.sex}, age ${y.age}, ${fmtNum(y.weight)} lb lifter.`
                  : "Strength standards use the sex, age and body weight in Profile. Add yours there for targets that fit you."}
              </li>
              <li>
                {
                  "Achievements reward showing up, streaks and running. Streaks use your weekly goal, and vacations never break them."
                }
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="disp">Progress and Data</h2>
            <ul className="rules small">
              <li>
                {
                  "Muscle Fatigue colors each muscle by recent work against your weekly set goals. A set counts fully for the main muscle and half for helpers."
                }
              </li>
              <li>
                {
                  "Bodyweight shows weigh-ins as dots and your 7-day average as a line."
                }
              </li>
              <li>
                {
                  "Signing in backs up your data and keeps your devices in step. Your Data copies or imports workout history and full backups."
                }
              </li>
            </ul>
          </section>
        </React.Fragment>
      )}
      {Q === "data" && (
        <section className="card">
          <h2 className="disp">Back Up or Move Your Data</h2>
          <p className="muted small">
            Every entry as text, one row per exercise: the date, the exercise,
            then reps and weight for each set. Runs list speed as reps, miles as
            weight, and the run time in minutes in a last column. Paste it
            anywhere to keep a copy, or import it on another device.
          </p>
          <textarea
            ref={ae}
            className="inp ta"
            readOnly={true}
            value={V}
            aria-label="Workout history"
          />
          <button className="btn" onClick={ue}>
            <Download size={16} aria-hidden="true" />
            {" Copy Workout History"}
          </button>
          <p
            className="small strong"
            style={{
              marginTop: 14,
            }}
          >
            Import Workout History
          </p>
          <textarea
            className="inp ta"
            value={N}
            onChange={(g) => S(g.target.value)}
            placeholder="Paste workout history here"
            aria-label="Workout history to import"
          />
          <button className="btn ghost" onClick={se}>
            <Upload size={16} aria-hidden="true" />
            {" Import Workout History"}
          </button>
        </section>
      )}
      {Q === "data" && (
        <section className="card">
          <h2 className="disp">Full Backup</h2>
          <p className="muted small">
            Everything in one piece of text: entries, weigh-ins, notes, routines
            and settings. Copy it somewhere safe, and paste it back here to
            restore.
          </p>
          <button
            className="btn"
            onClick={async () => {
              let g = JSON.stringify({
                app: "LiftLog",
                v: 2,
                saved: today(),
                state: {
                  ...t,
                  draft: null,
                },
              });
              try {
                await navigator.clipboard.writeText(g);
                notify("Backup copied.");
              } catch {
                W(g);
                notify("Select the text below and copy it.");
              }
            }}
          >
            <Download size={16} aria-hidden="true" />
            {" Copy full backup"}
          </button>
          {H && (
            <textarea
              className="inp ta"
              readOnly={true}
              value={H}
              aria-label="Full backup text"
            />
          )}
          <p
            className="small strong"
            style={{
              marginTop: 14,
            }}
          >
            Restore from a Backup
          </p>
          <textarea
            className="inp ta"
            value={L}
            onChange={(g) => {
              U(g.target.value);
              z(false);
            }}
            placeholder="Paste a full backup here"
            aria-label="Backup to restore"
          />
          {F ? (
            <div className="row">
              <button
                className="btn danger-solid"
                onClick={() => {
                  try {
                    let g = JSON.parse(L);
                    let O = g.state || g;
                    let J = t.uid === DEMO_USER_ID ? seedState() : blankState();
                    let ne = {
                      ...J,
                      ...O,
                      settings: {
                        ...J.settings,
                        ...(O.settings || {}),
                        goals: {
                          ...DEFAULT_WEEKLY_SET_GOALS,
                          ...((O.settings || {}).goals || {}),
                        },
                      },
                      draft: null,
                    };
                    update(() => ensureDraft(ne));
                    z(false);
                    U("");
                    notify("Backup restored." + Ne());
                  } catch {
                    notify("That doesn't look like a LiftLog backup.");
                  }
                }}
              >
                Replace Everything
              </button>
              <button className="btn ghost" onClick={() => z(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button
              className="btn ghost"
              onClick={() => {
                try {
                  let g = JSON.parse(L);
                  let O = g.state || g;
                  if (!O || !Array.isArray(O.log) || !O.plan) {
                    throw new Error("bad");
                  }
                  z(true);
                } catch {
                  notify("That doesn't look like a LiftLog backup.");
                }
              }}
            >
              <Upload size={16} aria-hidden="true" />
              {" Restore from backup"}
            </button>
          )}
        </section>
      )}
    </div>
  );
}

const RACK_CHOICES = [
  5,
  7.5,
  10,
  12.5,
  15,
  17.5,
  20,
  22.5,
  ...Array.from({ length: 20 }, (_, i) => 25 + i * 5),
];

// The dumbbells the user's gym has. Suggestions only use these weights.
function DumbbellRack({ rack, max, onChange }) {
  let [extra, setExtra] = React.useState("");
  let has = new Set(rack);
  let presets = max > 0 ? RACK_CHOICES.filter((w) => w <= max) : RACK_CHOICES;
  let all = [...new Set([...presets, ...rack])].sort((a, b) => a - b);
  let toggle = (w) =>
    onChange(
      has.has(w)
        ? rack.filter((x) => x !== w)
        : [...rack, w].sort((a, b) => a - b),
    );
  let add = () => {
    let w = parseFloat(extra);
    if (w > 0 && w <= 500 && !has.has(w)) toggle(w);
    setExtra("");
  };
  return (
    <div className="dbr">
      <div className="dbr-head">
        <span className="field-l">Dumbbells at my gym</span>
        {rack.length > 0 && (
          <button className="link small" onClick={() => onChange([])}>
            Clear
          </button>
        )}
      </div>
      <div className="dbr-chips">
        {all.map((w) => (
          <button
            key={w}
            className={"dbr-chip" + (has.has(w) ? " on" : "")}
            aria-pressed={has.has(w)}
            onClick={() => toggle(w)}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="dbr-add">
        <input
          className="inp"
          inputMode="decimal"
          placeholder="Other, e.g. 52.5"
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="btn sm" onClick={add} disabled={!extra}>
          Add
        </button>
      </div>
      <p className="muted small">
        {rack.length
          ? "Dumbbell lifts only suggest these weights, jumping to the next one you have."
          : "Leave empty to use every weight."}
      </p>
    </div>
  );
}

// Fill the weekly set goals from an experience level.
function GoalPresets({ goals, onPick }) {
  let match = (p) =>
    Object.entries(p).every(
      ([m, [a, b]]) => goals[m] && goals[m][0] === a && goals[m][1] === b,
    );
  return (
    <div className="gpre">
      <span className="small muted">Fill from experience level</span>
      <div className="seg" role="group" aria-label="Experience level">
        {Object.entries(SET_GOAL_PRESETS).map(([k, p]) => (
          <button
            key={k}
            className={"segb" + (match(p) ? " on" : "")}
            aria-pressed={match(p)}
            onClick={() => onPick(p)}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
