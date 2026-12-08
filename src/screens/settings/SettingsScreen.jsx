import React, { useMemo, useRef, useState } from "react";
import { NumberInput } from "../../components/inputs.jsx";
import {
  TAPE_COLORS,
  WEIGHT_LOOKS,
  WeightBadge,
} from "../../components/WeightBadge.jsx";
import {
  APP_VERSION,
  DEFAULT_WEEKLY_SET_GOALS,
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
import {
  computeBaselines,
  getProfile,
  strengthTargets,
} from "../../logic/medals.js";
import { isValidVacation, weekStartDay } from "../../logic/schedule.js";
import { blankState, loadState, newId } from "../../logic/state.js";
import { DEFAULT_USER_ID, stateSummary } from "../../logic/users.js";
import { PALETTES, paletteSwatches } from "../../styles/theme.js";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Sparkles,
  Upload,
} from "../../ui/icons.jsx";
import { Confetti } from "../today/Confetti.jsx";
import { ExerciseManager } from "./ExerciseManager.jsx";
import { GitHubSyncCard } from "./GitHubSyncCard.jsx";
import { LogEditor } from "./LogEditor.jsx";
import { RoutinesEditor } from "./RoutinesEditor.jsx";

export function SettingsScreen({
  S: t,
  update,
  notify,
  U: a,
  sync,
  saveSync,
  syncState,
  runSync,
}) {
  let [r, f] = useState(() => ({
    start: today(),
    end: today(),
  }));
  let [h, c] = useState(null);
  let [p, C] = useState(null);
  let [k, v] = useState(false);
  let [N, S] = useState("");
  let [w, b] = useState(false);
  let [L, U] = useState("");
  let [F, z] = useState(false);
  let [H, W] = useState("");
  let [$, d] = useState("");
  let [D, x] = useState(null);
  let [T, E] = useState(null);
  let [I, Z] = useState({
    name: "",
    icon: "tape",
  });
  let ae = useRef(null);
  let [Q, de] = useState(null);
  let be = (g) => {
    de(g);
    if (window.scrollTo) {
      window.scrollTo(0, 0);
    }
  };
  let j = {
    users: "Users",
    profile: "Profile",
    danger: "Danger Zone",
    vacations: "Vacations",
    look: "Appearance",
    equip: "Equipment and Rest",
    plan: "Routines",
    exercises: "Exercises",
    editlog: "Edit Log",
    sync: "GitHub Sync",
    goals: "Weekly Set Goals",
    rules: "How It Works",
    data: "Your Data",
  };
  let X = [
    {
      id: "cat:account",
      title: "Account",
      blurb: "Users, profile, calendar and appearance",
      pages: ["users", "profile", "look"],
    },
    {
      id: "cat:training",
      title: "Training",
      blurb: "Routines, exercises, goals, equipment and vacations",
      pages: ["plan", "exercises", "goals", "equip", "vacations"],
    },
    {
      id: "cat:data",
      title: "Data and Sync",
      blurb: "Edit log, GitHub sync and backups",
      pages: ["editlog", "sync", "data"],
    },
    {
      id: "cat:app",
      title: "App",
      blurb: "How it works, and the danger zone",
      pages: ["rules", "danger"],
    },
  ];
  let ee = (g) => X.find((O) => O.pages.includes(g));
  let te = Q && Q.startsWith("cat:") ? X.find((g) => g.id === Q) : null;
  let me = Q === null || te ? null : (ee(Q) || {}).id || null;
  let M = te || !ee(Q) ? "Settings" : ee(Q).title;
  let P = (
    <p className="muted small version">
      {"LiftLog "}
      {APP_VERSION}
    </p>
  );
  let y = getProfile(t);
  let m = (g) =>
    update((O) => ({
      ...O,
      settings: {
        ...O.settings,
        profile: {
          sex: "male",
          age: 29,
          weight: 153,
          ...((O.settings && O.settings.profile) || {}),
          ...g,
        },
      },
    }));
  let A = () =>
    y.weightAuto
      ? m({
          weightAuto: false,
          weight: Math.round(y.weight),
        })
      : m({
          weightAuto: true,
        });
  let B = (strengthTargets("Dumbbell Chest Press", t) || [])[2];
  let V = useMemo(() => exportTSV(t.log), [t.log]);
  let le = (g, O) => {
    let J = parseFloat(g);
    return isNaN(J) ? O : J;
  };
  let Ne = () =>
    sync && sync.repo && sync.token && sync.auto
      ? (saveSync({
          auto: false,
        }),
        " Auto-sync is now off so your GitHub copy is not changed.")
      : "";
  let ue = async () => {
    try {
      await navigator.clipboard.writeText(V);
      notify("Copied. Paste it into your sheet.");
    } catch {
      if (ae.current) {
        ae.current.select();
        try {
          document.execCommand("copy");
          notify("Copied. Paste it into your sheet.");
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
        "No rows found. Paste rows with a date, exercise, and reps and weight columns.",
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
      notify(`Nothing new. All ${g.length} rows are already in the app.`);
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
  return (
    <div className="stack">
      {Q === null ? (
        <React.Fragment>
          <h1 className="sr-only">Settings</h1>
          <nav className="menu" aria-label="Settings sections">
            {X.map((g) => (
              <button key={g.id} className="menurow" onClick={() => be(g.id)}>
                <span className="menu-text">
                  <span className="menu-t">{g.title}</span>
                  <span className="menu-d">{g.blurb}</span>
                </span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            ))}
          </nav>
          {P}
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
          <button className="back" onClick={() => be(me)}>
            <ChevronLeft size={20} aria-hidden="true" />
            {M}
          </button>
          <h1 className="sr-only">{j[Q]}</h1>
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
          let O = a.users.filter((K) => K.id !== DEFAULT_USER_ID);
          let J = !!(sync.repo && sync.token);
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
              <h3 className="disp dz-h">Delete a Profile</h3>
              <p className="muted small">
                Deleting a profile permanently erases everything in it:
                workouts, runs, weigh-ins, routines, goals, vacations, medals
                and achievements. If you only want to stop using it for a while,
                switch to another user instead and leave it alone.
              </p>
              {O.length === 0 ? (
                <p className="small">There are no other profiles to delete.</p>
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
                  {
                    " is the main profile and can't be deleted here. To erase its data, use Reset the app in Your Data."
                  }
                </p>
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
                        It is removed from your other devices, and its file is
                        deleted from GitHub, the next time they sync.
                      </li>
                    ) : (
                      <li>
                        GitHub Sync is off, so this only affects this device. A
                        copy on another device would stay there.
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
            <p className="muted small">
              {
                "Medal targets come from strength standards, which depend mainly on bodyweight, sex and age. Height doesn't change them. Changing these moves your targets."
              }
            </p>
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
            <label className="field">
              Age
              <NumberInput
                className="inp w"
                min={10}
                max={100}
                value={y.age}
                onCommit={(g) =>
                  m({
                    age: g,
                  })
                }
              />
            </label>
            <label className="chk small">
              <input type="checkbox" checked={y.weightAuto} onChange={A} />
              Always use my latest weigh-in
            </label>
            <label className="field">
              Bodyweight (lb)
              <NumberInput
                className="inp w"
                inputMode="decimal"
                min={60}
                max={500}
                value={y.weight}
                disabled={!!y.weightFrom}
                onCommit={(g) =>
                  m({
                    weight: g,
                  })
                }
              />
            </label>
            {y.weightAuto &&
              (y.weightFrom ? (
                <p className="muted small">
                  {"Using "}
                  {fmtNum(y.weight)}
                  {" lb from your weigh-in on "}
                  {formatShortDate(y.weightFrom)}
                  {
                    ". It updates each time you log a weigh-in, and your medal targets move with it."
                  }
                </p>
              ) : (
                <p className="muted small">
                  {
                    "You haven't logged a weigh-in yet, so the weight above is used until you do."
                  }
                </p>
              ))}
            {B && (
              <p className="muted small">
                {
                  "For this profile, Gold on the Dumbbell Chest Press is an estimated one-rep max of "
                }
                {fmtNum(B)}
                {" lb per dumbbell."}
              </p>
            )}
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
            <p className="muted small">
              Each user has their own workouts, routines, weigh-ins, medals and
              app icon. Tap Switch to change who you are logging as.
              {sync.repo && sync.token
                ? " Everyone syncs to your GitHub repository, each in their own file."
                : " Turn on GitHub Sync to back everyone up and share them across your devices."}
            </p>
            {a.users.map((g) => (
              <div key={g.id}>
                <div className="userrow">
                  <img
                    src={svgDataUrl(appIconSvg(g.icon))}
                    alt=""
                    width="44"
                    height="44"
                  />
                  <div className="grow nm">
                    <span className="strong">{g.name}</span>
                    {g.id === a.current && (
                      <span className="small muted">Current user</span>
                    )}
                  </div>
                  {g.id !== a.current && (
                    <button
                      className="btn sm"
                      disabled={a.busy}
                      onClick={() => a.switchTo(g.id)}
                    >
                      Switch
                    </button>
                  )}
                  <button
                    className="btn sm ghost"
                    onClick={() =>
                      E(
                        T && T.id === g.id
                          ? null
                          : {
                              id: g.id,
                              name: g.name,
                              icon: g.icon,
                            },
                      )
                    }
                  >
                    {T && T.id === g.id ? "Close" : "Edit"}
                  </button>
                </div>
                {T && T.id === g.id && (
                  <div className="editbox">
                    <label className="field">
                      Name
                      <input
                        className="inp"
                        maxLength={24}
                        value={T.name}
                        onChange={(O) =>
                          E({
                            ...T,
                            name: O.target.value,
                          })
                        }
                      />
                    </label>
                    <div className="field">
                      <span>Icon</span>
                      <div
                        className="icons"
                        role="group"
                        aria-label="User icon"
                      >
                        {APP_ICONS.map((O) => (
                          <button
                            key={O.id}
                            className={
                              "iconopt" + (T.icon === O.id ? " on" : "")
                            }
                            aria-pressed={T.icon === O.id}
                            onClick={() =>
                              E({
                                ...T,
                                icon: O.id,
                              })
                            }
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
                    <div className="row">
                      <button
                        className="btn sm"
                        onClick={async () => {
                          let O = await a.edit(g.id, {
                            name: T.name,
                            icon: T.icon,
                          });
                          if (O.ok) {
                            E(null);
                            notify("Saved.");
                          } else {
                            notify(O.msg);
                          }
                        }}
                      >
                        Save
                      </button>
                      <button className="btn sm ghost" onClick={() => E(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </section>
          <section className="card">
            <h2 className="disp">Add a User</h2>
            <p className="muted small">
              They start with no history and the Push, Pull and Legs routines,
              and you switch to them right away.
            </p>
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
              <div className="icons" role="group" aria-label="New user icon">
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
                await a.switchTo(g.id);
                notify(`${O} added. You're now logging as ${O}.`);
              }}
            >
              Add user
            </button>
          </section>
        </React.Fragment>
      )}
      {Q === "look" && (
        <React.Fragment>
          <section className="card">
            <h2 className="disp">Theme</h2>
            <div className="seg" role="group" aria-label="Theme">
              {[
                ["light", "Light"],
                ["dark", "Dark"],
                ["system", "Match My Phone"],
              ].map(([g, O]) => (
                <button
                  key={g}
                  className={
                    "segb" + ((t.settings.theme || "light") === g ? " on" : "")
                  }
                  aria-pressed={(t.settings.theme || "light") === g}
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
              Pick a color scheme. It works with Light, Dark, or Match My Phone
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
          <section className="card">
            <h2 className="disp">
              {"App Icon for "}
              {(a.users.find((g) => g.id === a.current) || a.users[0]).name}
            </h2>
            <p className="muted small">
              Each user has their own icon. It shows next to their name and is
              what you get when you add LiftLog to the Home Screen for them.
            </p>
            <div className="icons" role="group" aria-label="App icon">
              {APP_ICONS.map((g) => (
                <button
                  key={g.id}
                  className={
                    "iconopt" +
                    ((a.users.find((O) => O.id === a.current) || a.users[0])
                      .icon === g.id
                      ? " on"
                      : "")
                  }
                  aria-pressed={
                    (a.users.find((O) => O.id === a.current) || a.users[0])
                      .icon === g.id
                  }
                  onClick={() => {
                    a.edit(a.current, {
                      icon: g.id,
                    });
                    applyAppIcon(g.id);
                    d("");
                  }}
                >
                  <img src={svgDataUrl(g.svg)} alt="" width="64" height="64" />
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
                  {(a.users.find((g) => g.id === a.current) || a.users[0]).name}
                  {", so you can add a separate icon for each user."}
                </li>
              </ol>
              <button
                className="btn sm"
                onClick={async () => {
                  let g = a.users.find((J) => J.id === a.current) || a.users[0];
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
      {Q === "plan" && (
        <RoutinesEditor
          S={t}
          update={update}
          notify={notify}
          onOpenExercises={() => be("exercises")}
        />
      )}
      {Q === "exercises" && (
        <ExerciseManager S={t} update={update} notify={notify} />
      )}
      {Q === "editlog" && <LogEditor S={t} update={update} notify={notify} />}
      {Q === "sync" && (
        <GitHubSyncCard
          sync={sync}
          saveSync={saveSync}
          syncState={syncState}
          runSync={runSync}
          notify={notify}
        />
      )}
      {Q === "goals" && (
        <section className="card">
          <p className="muted small">
            {
              "These set the shaded bands on the Progress screen. A set counts as 1 for an exercise's main muscle and half for each helper muscle. Adjust the goals to whatever feels reachable with your routines."
            }
          </p>
          {MUSCLES.map((g) => {
            let O = (t.settings.goals || DEFAULT_WEEKLY_SET_GOALS)[g] ||
              DEFAULT_WEEKLY_SET_GOALS[g] || [0, 0];
            let J = (ne, Be) =>
              update((q) => {
                let he = {
                  ...(q.settings.goals || DEFAULT_WEEKLY_SET_GOALS),
                };
                let we = [...(he[g] || DEFAULT_WEEKLY_SET_GOALS[g] || [0, 0])];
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
                <span className="small strong grow">{g}</span>
                <label className="small">
                  From
                  <NumberInput
                    className="inp mini"
                    min={0}
                    max={99}
                    value={O[0]}
                    onCommit={(ne) => J(0, ne)}
                  />
                </label>
                <label className="small">
                  To
                  <NumberInput
                    className="inp mini"
                    min={0}
                    max={99}
                    value={O[1]}
                    onCommit={(ne) => J(1, ne)}
                  />
                </label>
              </div>
            );
          })}
          <button
            className="btn ghost sm"
            onClick={() =>
              update((g) => ({
                ...g,
                settings: {
                  ...g.settings,
                  goals: JSON.parse(JSON.stringify(DEFAULT_WEEKLY_SET_GOALS)),
                },
              }))
            }
          >
            Use suggested goals
          </button>
        </section>
      )}
      {Q === "rules" && (
        <React.Fragment>
          <section className="card">
            <h2 className="disp">Logging a Workout</h2>
            <ul className="rules small">
              <li>
                Today shows the next routine in your rotation. Tap another
                routine in the rotation, at the top, to switch.
              </li>
              <li>
                Each exercise shows a target weight. Reps start blank and the
                weight is filled in. Type your reps, then tap the check mark to
                log the set.
              </li>
              <li>
                {
                  "Under every set you can see last time's reps and weight. When you beat it, a green tag shows by how much, like +10 lb or +2 reps."
                }
              </li>
              <li>
                An optional rest timer can count down after each set. It is off
                by default. Turn it on and set its length in Equipment and Rest.
              </li>
              <li>
                Tap More on any exercise to add a set, freeze its weight, add a
                note (for form cues or machine settings like seat height), or
                skip it. A note shows on its card and in its history.
              </li>
              <li>
                Timed exercises, like planks, show a Start button on each set.
                Tap it to count up and tap again to stop and fill in the
                seconds, or just type them. Your phone buzzes when you reach the
                target. Switch any exercise to Time in Exercises.
              </li>
              <li>
                Finish workout saves everything, then shows any new personal
                bests, any medals you earned, and what changes next time.
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="disp">How the Weight Is Chosen</h2>
            <ul className="rules small">
              <li>
                Every exercise is 3 sets with a goal of 12 reps on every set.
              </li>
              <li>
                {
                  "Hit 12 on all 3 sets and the weight goes up by that exercise's jump (Add Weight)."
                }
              </li>
              <li>
                Otherwise the weight stays and you work toward 12 (Build Reps).
              </li>
              <li>
                Averaging under 7 reps two sessions in a row with no
                improvement: about 10% lighter (Back Off).
              </li>
              <li>
                Stalled is hard to trigger on purpose. It takes at least five
                sessions at one weight where none of the last four beat your
                earlier best (more total reps, or more reps on any single set),
                spread over at least two weeks.
              </li>
              <li>
                Away 14 days or more: you start a little lighter and rebuild
                (Ease Back In).
              </li>
              <li>
                At your heaviest dumbbell, the weight holds (Max Dumbbell). Set
                that limit in Equipment and rest.
              </li>
              <li>
                To rename an exercise, open it in Exercises and tap Rename. Your
                logged sessions, routines, goals, notes and medals all move to
                the new name. Renaming a built-in exercise makes it your own
                copy and hides the original, and renaming it back to the
                original name restores it.
              </li>
              <li>
                Freeze weight, under More on an exercise or in Exercises, keeps
                an exercise at its current weight. It still eases you back in
                after a long break.
              </li>
              <li>
                {
                  "Timed exercises work the same way with seconds. Hold the target on every set and it goes up by that exercise's jump (Add Time). Otherwise it holds while you build time."
                }
              </li>
              <li>
                Deload Week, on Today, makes everything about 10% lighter with
                one fewer set. Each routine counts from the last deload workout
                you finished on that routine, so finishing one on Legs restarts
                the 8-week reminder for Legs only. Deload sessions are lighter
                on purpose, so the next normal workout is based on your last
                normal one, not on the deload. A vacation restarts the timers
                for every routine.
              </li>
              <li>
                Vacations, in Settings, are days you cannot train. A vacation
                never breaks a streak: a week with a vacation day either counts,
                if you still hit your goal, or is skipped. Vacation days between
                workouts also keep your days-in-a-row going, and they do not
                count as time away.
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="disp">Medals</h2>
            <ul className="rules small">
              <li>
                Sets: 12, 36, 75 and 150 for Bronze, Silver, Gold and Platinum,
                the same for every exercise. Runs: 4, 12, 25 and 50.
              </li>
              <li>
                Volume (reps times weight): the number of sessions it would take
                at the standard weights for that exercise, 4, 12, 25 and 50
                sessions of 3 sets of 10 at the beginner, novice, intermediate
                and advanced weights, rounded to clean numbers. Runs count miles
                (10, 50, 150 and 500).
              </li>
              <li>
                Max Weight uses your estimated one-rep max, your best set
                adjusted for how many reps you did, against strength standards
                for your profile. Bronze, Silver, Gold and Platinum are the
                beginner, novice, intermediate and advanced standards. Set your
                age, sex and bodyweight in Settings, Account, Profile, or tick
                the box there to use your latest weigh-in. Machine standards are
                approximate because stacks differ by brand, and a target that
                needs dumbbells heavier than your heaviest is marked.
              </li>
              <li>
                Timed exercises count total seconds held (10 minutes, 30
                minutes, 1 hour and 2 hours), and Longest Hold uses your average
                hold per set: 30 seconds, 1, 2 and 3 minutes.
              </li>
              <li>
                On the Medals screen, filter by All, Sets, Volume or Max Weight,
                and sort by closest to next medal, highest medal, biggest
                strength gain, name, most sets, most volume, or last trained.
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="disp">Achievements</h2>
            <ul className="rules small">
              <li>
                Switch to Achievements at the top of the Medals screen. There
                are 20, worth 1,000 points in all. Most are about showing up and
                about running, since the medals already cover each exercise.
              </li>
              <li>
                They are worked out from your history and settings, so ones you
                have already earned unlock right away. They always show the
                current picture: if you change something that earned one, like
                your profile, it locks again.
              </li>
              <li>
                Locked ones show your progress. Two are secret until you unlock
                them.
              </li>
              <li>
                You are told as soon as you finish a workout or log a run.
                Streaks use the weekly workout goal from the Log screen, and
                vacation days never break them.
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="disp">Progress</h2>
            <ul className="rules small">
              <li>
                Exercise History, on Progress, lists every exercise you have
                logged. Tick Only exercises in my routines to shorten the list
                to the ones that are in a routine right now (Run always stays).
                The box remembers your choice on this device.
              </li>
              <li>
                Muscle Fatigue, on Progress, colours a body figure by how
                fatigued each muscle is right now. Every day you work a muscle
                adds fatigue equal to its sets, harder sessions take longer to
                recover from (about 2 days for 1 set, 3.6 days for 6 sets, up to
                6 days), and sessions close together stack up. The colour
                compares what is left with your weekly goal for that muscle:
                grey is rested, then sand, orange and coral, and deep red once
                the leftover fatigue passes your weekly goal. Tap a muscle for
                details, or open Sets per muscle for the weekly numbers and goal
                bands. A set counts as 1 for the main muscle and half for each
                helper muscle (like glutes on Leg Press). Change the goals in
                Weekly Set Goals.
              </li>
              <li>
                Bodyweight, at the bottom, is where you log your weight. It
                shows your weigh-ins as dots and your 7-day average as a line,
                plus whether your weight is steady while your lifts rise.
              </li>
              <li>
                Personal bests are the heaviest weight (5+ reps), then the most
                total reps at the same weight, then the most volume. The summary
                shows one per exercise, and deload workouts do not count.
              </li>
              <li>
                Exercise history: choose an exercise to see its average weight
                or volume per session, plus a table of every session. Average
                weight is the mean of all your sets. Goal hit means 12 on every
                set, and Heavier means a higher average weight than the time
                before.
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="disp">Log, Routines, Look and Data</h2>
            <ul className="rules small">
              <li>
                The Log tab has your Workout Calendar and your workouts per week
                for the last 8 weeks. Filled days are workouts, ring days are
                runs, a ring around a filled day means both, and tapping a day
                shows what you did. A week begins on the day you choose in
                Settings, Account, Profile (Sunday to start). A streak is weeks
                in a row that reach your weekly goal, which you set there. Edit
                Log, in Settings, lets you pick a day and add, edit or delete
                its entries.
              </li>
              <li>
                {
                  "Push, Pull and Legs are your starting routines. In Routines you build workouts: add your own, start from a copy of another, choose and order each routine's exercises, rename, delete, and choose which ones are in the rotation."
                }
              </li>
              <li>
                In Exercises, tap any exercise to change its main muscle, helper
                muscles, equipment, sets, goal reps, weight jump, freeze, or
                note, or create a brand-new exercise.
              </li>
              <li>
                In Appearance, pick Light, Dark or Match My Phone, one of six
                looks for the target weight, and an app icon. iPhone only reads
                the icon when an app is added to the Home Screen, so the steps
                are on that page.
              </li>
              <li>
                {
                  "Everything is saved on this device. In Your data, Copy log backs up to your sheet and Import rows brings sheet data in. "
                }
              </li>
              <li>
                In Routines, tap Change goal on an exercise to give it its own
                sets, goal, or jump in that one routine. Your defaults in
                Exercises stay the same. If you change the rep goal, that
                routine keeps its own progress for the exercise.
              </li>
              <li>
                In Exercises, Run lets you set optional goals: a target distance
                that grows by an amount you choose, a time goal for a distance,
                and runs or miles per week. The Run card on Today shows your
                progress and tells you when you hit one. Runs are logged as a
                distance and a time, like 27:30 or just 27.5 for minutes. Runs
                from before time was tracked show an estimate: their distance
                divided by their old speed, to the nearest minute.
              </li>
              <li>
                Users, in Settings, lets you add people and switch between them.
                Each user has their own workouts, routines, medals, weigh-ins
                and app icon.
              </li>
              <li>
                {
                  "Danger Zone, in Settings, App, is where you delete a profile. It shows what is inside it, offers a backup, and asks you to tick a box and type the profile's name first, because it can't be undone. The original profile can't be deleted."
                }
              </li>
              <li>
                GitHub Sync, in Settings, saves your data to a private GitHub
                repository a few seconds after each change and merges in changes
                from your other devices, so nothing is lost. A workout in
                progress stays on your phone until you finish it. Start Over and
                Restore turn auto-sync off so they never overwrite your GitHub
                copy.
              </li>
              <li>
                Full Backup, in Your Data, saves everything (entries, weigh-ins,
                notes, routines and settings) as one piece of text you can paste
                back to restore.
              </li>
              <li>
                Tap Settings again at any time to jump back to the full menu.
              </li>
            </ul>
          </section>
        </React.Fragment>
      )}
      {Q === "data" && (
        <section className="card">
          <h2 className="disp">Back Up or Move Your Data</h2>
          <p className="muted small">
            This exports every entry in the same columns as your Google Sheet
            (Run: speed in the reps column, miles in the weight column, and the
            run time in minutes in an extra last column).
          </p>
          <textarea
            ref={ae}
            className="inp ta"
            readOnly={true}
            value={V}
            aria-label="Exported log"
          />
          <button className="btn" onClick={ue}>
            <Download size={16} aria-hidden="true" />
            {" Copy log"}
          </button>
          <p
            className="small strong"
            style={{
              marginTop: 14,
            }}
          >
            Import Rows from Your Sheet
          </p>
          <textarea
            className="inp ta"
            value={N}
            onChange={(g) => S(g.target.value)}
            placeholder="Paste rows copied from your Google Sheet"
            aria-label="Rows to import"
          />
          <button className="btn ghost" onClick={se}>
            <Upload size={16} aria-hidden="true" />
            {" Import rows"}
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
                    let J =
                      t.uid === DEFAULT_USER_ID ? seedState() : blankState();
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
      {Q === "data" && (
        <section className="card">
          <h2 className="disp">Start Over</h2>
          <p className="muted small">
            {t.uid === DEFAULT_USER_ID
              ? "Resets everything to the demo data: the workout log through Dec 8, 2026 and its routines."
              : `Erases ${(a.users.find((g) => g.id === a.current) || a.users[0]).name}'s workouts, weigh-ins, notes and settings and goes back to the Push, Pull and Legs routines. Other users are not affected.`}
          </p>
          {w ? (
            <div className="row">
              <button
                className="btn danger-solid"
                onClick={() => {
                  update(() =>
                    t.uid === DEFAULT_USER_ID ? seedState() : blankState(),
                  );
                  b(false);
                  notify("Reset." + Ne());
                }}
              >
                Yes, erase my changes
              </button>
              <button className="btn ghost" onClick={() => b(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="btn ghost danger" onClick={() => b(true)}>
              Reset the app
            </button>
          )}
        </section>
      )}
    </div>
  );
}
