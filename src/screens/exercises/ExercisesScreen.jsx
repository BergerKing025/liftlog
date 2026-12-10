import React, { useMemo, useState } from "react";
import { MUSCLES } from "../../constants.js";
import { hrefFor, navigate } from "../../lib/router.js";
import { allExerciseNames, getExerciseConfig } from "../../logic/exercises.js";
import { ChevronRight, Plus, Search } from "../../ui/icons.jsx";

const SORTS = [
  ["routine", "By Routine"],
  ["muscle", "By Muscle"],
  ["az", "A to Z"],
];

// Every exercise you do, linking to its own page.
export function ExercisesScreen({ S: t, update }) {
  let [q, setQ] = useState("");
  let sort = t.settings.exSort || "routine";
  let plan = t.plan || {};
  let names = useMemo(() => {
    let inPlan = new Set(Object.values(plan).flat());
    let logged = new Set(t.log.map((e) => e.ex));
    let custom = t.custom || {};
    let n = allExerciseNames(t).filter(
      (x) => inPlan.has(x) || logged.has(x) || custom[x],
    );
    if (logged.has("Run")) n.push("Run");
    return n.sort();
  }, [t.log, t.plan, t.custom, t.removed, t.renames]);
  let info = (n) => {
    if (n === "Run") return { muscles: [], sub: "Cardio" };
    let c = getExerciseConfig(n, t);
    let m = c.muscles || [];
    return {
      muscles: m,
      sub: [m.join(", "), c.type].filter(Boolean).join(" / "),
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
    <div className="stack">
      <h1 className="sr-only">Exercises</h1>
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
          onClick={() => navigate(hrefFor.settings("exercises"))}
        >
          <Plus size={20} aria-hidden="true" />
        </button>
      </div>
      {!s && (
        <div className="pills" role="group" aria-label="Group exercises">
          {SORTS.map(([k, label]) => (
            <button
              key={k}
              className={"pill" + (sort === k ? " on" : "")}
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
        <div key={(g || "") + i}>
          {g && <h2 className="ex-grp">{g}</h2>}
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
                  <ChevronRight size={16} aria-hidden="true" />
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
