import { GbaBar } from "../kaiju/KaijuHome.jsx";
import { PixelIcon } from "../../components/PixelIcon.jsx";
import React, { useMemo, useState } from "react";
import { MUSCLES } from "../../constants.js";
import { hrefFor, navigate } from "../../lib/router.js";
import { formatShortDate } from "../../lib/format.js";
import {
  allExerciseNames,
  entriesFor,
  fmtSets,
  fmtTimedSets,
  getExerciseConfig,
} from "../../logic/exercises.js";
import { computeMedals } from "../../logic/medals.js";
import { rotationOf } from "../../logic/routines.js";
import { iconFor } from "../../components/MedalBadges.jsx";
import { ChevronRight, Plus, Search } from "../../ui/icons.jsx";

const SORTS = [
  ["routine", "By Routine"],
  ["muscle", "By Muscle"],
  ["az", "A to Z"],
];

// Every exercise you do, linking to its own page.
export function ExercisesScreen({ S: t, update }) {
  if (t.settings.layout === "desktop")
    return <ExercisesDesk S={t} update={update} />;
  return <ExercisesMobile S={t} update={update} />;
}

function ExercisesMobile({ S: t, update }) {
  let [q, setQ] = useState("");
  let sort = t.settings.exSort || "routine";
  let plan = t.plan || {};
  let names = useMemo(
    () => [...new Set([...allExerciseNames(t), "Run"])].sort(),
    [t.log, t.plan, t.custom, t.removed, t.renames],
  );
  let info = (n) => {
    if (n === "Run") return { muscles: [], sub: "Cardio" };
    let c = getExerciseConfig(n, t);
    let m = c.muscles || [];
    return {
      muscles: m,
      sub: [m.join(", "), c.type].filter(Boolean).join(" | "),
    };
  };
  let groups;
  let s = q.trim().toLowerCase();
  if (s) {
    groups = [[null, names.filter((n) => n.toLowerCase().includes(s))]];
  } else if (sort === "az") {
    groups = [[null, names]];
  } else if (sort === "muscle") {
    let by = {};
    names.forEach((n) => {
      let m = info(n).muscles[0] || (n === "Run" ? "Cardio" : "Other");
      (by[m] = by[m] || []).push(n);
    });
    groups = [...MUSCLES, "Cardio", "Other"]
      .filter((m) => by[m])
      .map((m) => [m, by[m]]);
  } else {
    let seen = new Set();
    let rot = t.rotation || Object.keys(plan);
    let active = Object.keys(plan).filter((r) => rot.includes(r));
    groups = active
      .map((r) => [r, plan[r]])
      .filter(([, list]) => list.length)
      .map(([r, list]) => {
        list.forEach((n) => seen.add(n));
        return [r, list.filter((n) => names.includes(n))];
      });
    let rest = names.filter((n) => !seen.has(n));
    if (rest.length) groups.push(["Not in a Routine", rest]);
  }
  return (
    <div className="kj-gba me-gba exs-gba">
      <GbaBar title="EXERCISES" tab menu />
      <div className="ex-top">
        <label className="ex-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${names.length} exercises`}
            aria-label="Search exercises"
          />
        </label>
        <button
          className="iconbtn"
          aria-label="Add an exercise"
          onClick={() => navigate(hrefFor.newExercise())}
        >
          <Plus size={20} aria-hidden="true" />
        </button>
      </div>
      {!s && (
        <div className="exs-seg" role="group" aria-label="Group exercises">
          {SORTS.map(([k, label]) => (
            <button
              key={k}
              className={"exs-segb" + (sort === k ? " on" : "")}
              aria-pressed={sort === k}
              onClick={() =>
                update((x) => ({
                  ...x,
                  settings: { ...x.settings, exSort: k },
                }))
              }
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {groups.map(([g, list], i) => (
        <div key={(g || "") + i} className="gba-win exs-grp">
          {g && <h2 className="exs-grp-t">{g.toUpperCase()}</h2>}
          {list.length ? (
            <div className="ex-list">
              {list.map((n) => (
                <button
                  key={n}
                  className="ex-item"
                  onClick={() => navigate(hrefFor.exercise(n))}
                >
                  <span className="grow">
                    <span className="ex-nm">{n}</span>
                    <span className="ex-sub">{info(n).sub}</span>
                  </span>
                  <PixelIcon name="fwd" px={2} />
                </button>
              ))}
            </div>
          ) : (
            <p className="muted small">No exercises found.</p>
          )}
        </div>
      ))}
    </div>
  );
}

function fmtRun(sets) {
  let s = (sets || [])[0];
  return s && s.w ? `${s.w} mi` : "";
}

// Desktop: filters in a sidebar, every exercise in a table.
function ExercisesDesk({ S: t, update }) {
  let [q, setQ] = useState("");
  let [mus, setMus] = useState("All");
  let [type, setType] = useState("All");
  let sort = t.settings.exSort || "routine";
  let plan = t.plan || {};
  let names = useMemo(
    () => [...new Set([...allExerciseNames(t), "Run"])].sort(),
    [t.log, t.plan, t.custom, t.removed, t.renames],
  );
  let medals = useMemo(() => {
    let by = {};
    computeMedals(t).forEach((m) => (by[m.name] = by[m.name] || []).push(m));
    return by;
  }, [t.log, t.baselines, t.settings]);
  let rows = useMemo(() => {
    let o = {};
    names.forEach((n) => {
      let run = n === "Run";
      let c = run ? null : getExerciseConfig(n, t);
      let e = entriesFor(t.log, n);
      let last = e[e.length - 1];
      o[n] = {
        run,
        muscle: run ? "Cardio" : (c.muscles || [])[0] || "Other",
        muscles: run ? [] : c.muscles || [],
        type: run ? "Cardio" : c.type || "Other",
        frozen: !run && c.frozen,
        last,
        lastText: !last
          ? ""
          : run
            ? fmtRun(last.sets)
            : c.mode === "time"
              ? fmtTimedSets(last.sets)
              : fmtSets(last.sets),
        sessions: new Set(e.map((x) => x.date)).size,
        routines: Object.keys(plan).filter((r) => plan[r].includes(n)),
      };
    });
    return o;
  }, [names, t]);
  let s = q.trim().toLowerCase();
  let shown = names.filter(
    (n) =>
      (!s || n.toLowerCase().includes(s)) &&
      (mus === "All" || rows[n].muscle === mus) &&
      (type === "All" || rows[n].type === type),
  );
  let count = (key, v) =>
    names.filter(
      (n) =>
        rows[n][key] === v &&
        (key === "muscle"
          ? type === "All" || rows[n].type === type
          : mus === "All" || rows[n].muscle === mus),
    ).length;
  let muscles = [...MUSCLES, "Cardio", "Other"].filter((m) =>
    names.some((n) => rows[n].muscle === m),
  );
  let types = [...new Set(names.map((n) => rows[n].type))].sort();
  let groups;
  if (sort === "az") groups = [[null, shown]];
  else if (sort === "muscle")
    groups = muscles
      .map((m) => [m, shown.filter((n) => rows[n].muscle === m)])
      .filter(([, l]) => l.length);
  else {
    let rot = rotationOf(t);
    let active = Object.keys(plan).filter((r) => rot.includes(r));
    let seen = new Set();
    groups = active
      .map((r) => {
        plan[r].forEach((n) => seen.add(n));
        return [r, plan[r].filter((n) => shown.includes(n))];
      })
      .filter(([, l]) => l.length);
    let rest = shown.filter((n) => !seen.has(n));
    if (rest.length) groups.push(["Not in a Routine", rest]);
  }
  let setSort = (k) =>
    update((x) => ({ ...x, settings: { ...x.settings, exSort: k } }));
  let opt = (on, label, n, onClick, dot) => (
    <button
      key={label}
      className={"md-opt" + (on ? " sel" : "")}
      aria-pressed={on}
      onClick={onClick}
    >
      {dot}
      {label}
      {n != null && <b>{n}</b>}
    </button>
  );
  let row = (n) => {
    let r = rows[n];
    let ms = medals[n] || [];
    return (
      <a
        key={n}
        className="exd-row"
        href={hrefFor.exercise(n)}
        onClick={(ev) => {
          ev.preventDefault();
          navigate(hrefFor.exercise(n));
        }}
      >
        <span className="exd-nm">
          <b>{n}</b>
          <span className="small muted">
            {r.run ? "Cardio" : r.muscles.join(", ") || "Custom"}
          </span>
        </span>
        <span className="exd-type">{r.type}</span>
        <span className="exd-rts">
          {r.routines.length ? (
            r.routines.map((x) => (
              <span key={x} className="exd-chip">
                {x}
              </span>
            ))
          ) : (
            <span className="muted">–</span>
          )}
        </span>
        <span className="exd-last">
          {r.last ? (
            <React.Fragment>
              <span>{r.lastText}</span>
              <span className="small muted">
                {formatShortDate(r.last.date) +
                  ` · ${r.sessions} ${r.sessions === 1 ? "session" : "sessions"}`}
              </span>
            </React.Fragment>
          ) : (
            <span className="muted">Not done yet</span>
          )}
        </span>
        <span className="exd-meds">
          {ms.map((m) => {
            let Icon = iconFor(m.cat, r.run, m.timed);
            return (
              <span
                key={m.cat}
                className={"exd-md" + (m.tier ? " m-" + m.tier : " none")}
                title={`${m.label}: ${m.tier || "No medal yet"}`}
              >
                <Icon size={13} aria-hidden="true" />
              </span>
            );
          })}
        </span>
        <ChevronRight size={16} className="exd-chev" aria-hidden="true" />
      </a>
    );
  };
  return (
    <div className="kj-gba me-gba desk exsd-gba">
      <GbaBar title="EXERCISES" tab />
      <div className="md-wrap exd-wrap">
        <aside className="md-side">
          <label className="ex-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${names.length} exercises`}
              aria-label="Search exercises"
            />
          </label>
          <button
            className="dash-btn"
            onClick={() => navigate(hrefFor.newExercise())}
          >
            <Plus size={16} aria-hidden="true" />
            New Exercise
          </button>
          <div>
            <h4 className="md-h">Group By</h4>
            {SORTS.map(([k, label]) =>
              opt(sort === k, label.replace(/^By /, ""), null, () =>
                setSort(k),
              ),
            )}
          </div>
          <div>
            <h4 className="md-h">Muscle</h4>
            {opt(mus === "All", "All", null, () => setMus("All"))}
            {muscles.map((m) =>
              opt(mus === m, m, count("muscle", m), () =>
                setMus(mus === m ? "All" : m),
              ),
            )}
          </div>
          <div>
            <h4 className="md-h">Equipment</h4>
            {opt(type === "All", "All", null, () => setType("All"))}
            {types.map((m) =>
              opt(type === m, m, count("type", m), () =>
                setType(type === m ? "All" : m),
              ),
            )}
          </div>
        </aside>
        <div className="exd-main">
          {groups.length ? (
            groups.map(([g, list], i) => (
              <section key={(g || "") + i} className="card exd-card">
                <div className="card-head">
                  <h2 className="disp exs-grp-t">
                    {(g || "All Exercises").toUpperCase()}
                  </h2>
                  <span className="small muted">{`${list.length} ${list.length === 1 ? "exercise" : "exercises"}`}</span>
                </div>
                <div className="exd-cols small muted" aria-hidden="true">
                  <span>Exercise</span>
                  <span>Equipment</span>
                  <span>Routines</span>
                  <span>Last Time</span>
                  <span>Medals</span>
                  <span />
                </div>
                <div className="exd-list">{list.map(row)}</div>
              </section>
            ))
          ) : (
            <section className="card">
              <p className="muted">No exercises match.</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
