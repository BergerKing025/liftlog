import React, { useMemo, useState } from "react";
import { MedalBadges } from "../../components/MedalBadges.jsx";
import { fmtDuration, fmtNum, formatShortDate } from "../../lib/format.js";
import { goBack, hrefFor, navigate, slugify } from "../../lib/router.js";
import {
  ExerciseSettingsPanel,
  RunGoalsPanel,
} from "../settings/ExerciseManager.jsx";
import { toggleFreeze } from "../../logic/draft.js";
import {
  allExerciseNames,
  entriesFor,
  getExerciseConfig,
  loggedExerciseNames,
  makeDeloadFilter,
  realSets,
} from "../../logic/exercises.js";
import { computeMedals } from "../../logic/medals.js";
import { chartColors } from "../../styles/theme.js";
import { ChevronLeft, Lock, Pencil, Settings } from "../../ui/icons.jsx";
import { ExerciseNote, NoteText } from "../today/ExerciseNote.jsx";
import { ExerciseHistory } from "./ExerciseHistory.jsx";

export const findExerciseBySlug = (t, slug) =>
  [...new Set([...allExerciseNames(t), ...loggedExerciseNames(t), "Run"])].find(
    (n) => slugify(n) === slug,
  ) || null;

// Everything about one exercise: history, medals and its settings.
export function ExercisePage({ slug, S: t, update, notify, dark }) {
  let [editing, setEditing] = useState(false);
  let name = findExerciseBySlug(t, slug);
  let medals = useMemo(
    () => (name ? computeMedals(t).filter((m) => m.name === name) : []),
    [t.log, t.baselines, t.settings.profile, t.custom, t.overrides, name],
  );
  let back = (
    <button className="back" onClick={() => goBack(hrefFor.tab("exercises"))}>
      <ChevronLeft size={20} aria-hidden="true" />
      Back
    </button>
  );
  if (!name) {
    return (
      <div className="stack">
        {back}
        <section className="card">
          <h1 className="disp page-title">Exercise not found</h1>
          <p className="muted small">It may have been renamed or deleted.</p>
        </section>
      </div>
    );
  }
  let run = name === "Run";
  let cfg = getExerciseConfig(name, t);
  let timed = cfg.mode === "time";
  let isDeload = makeDeloadFilter(t);
  let sessions = entriesFor(t.log, name);
  let normal = sessions.filter((e) => !isDeload(e));
  let routines = Object.keys(t.plan || {}).filter((r) =>
    t.plan[r].includes(name),
  );
  let best = null;
  if (!run) {
    normal.forEach((e) =>
      realSets(e.sets).forEach((s) => {
        let better = timed
          ? !best || s.r > best.r
          : !best || s.w > best.w || (s.w === best.w && s.r > best.r);
        if (better) best = { ...s, date: e.date };
      }),
    );
  } else {
    sessions.forEach((e) => {
      if (!best || e.sets[0].w > best.w) best = { ...e.sets[0], date: e.date };
    });
  }
  let bestText = !best
    ? "-"
    : run
      ? `${fmtNum(best.w)} mi`
      : timed
        ? fmtDuration(best.r)
        : `${fmtNum(best.w)} × ${best.r}`;
  return (
    <div className="stack">
      {back}
      <section className="card">
        <h1 className="disp page-title">{name}</h1>
        {!run && (
          <p className="muted small">
            {cfg.muscles.join(", ") || "Custom"}
            {" / "}
            {cfg.type}
            {timed ? " / Timed" : ""}
          </p>
        )}
        <div className="stats">
          <div className="stat">
            <span className="disp stat-n">{sessions.length}</span>
            <span className="small muted">Sessions</span>
          </div>
          <div className="stat">
            <span className="disp stat-n">{bestText}</span>
            <span className="small muted">
              {run ? "Longest" : timed ? "Longest Hold" : "Best Set (lb)"}
            </span>
          </div>
          <div className="stat">
            <span className="disp stat-n">
              {sessions.length ? formatShortDate(sessions[0].date) : "-"}
            </span>
            <span className="small muted">First Logged</span>
          </div>
        </div>
        {!run && (
          <p className="muted small ex-meta">
            {routines.length
              ? `In ${routines.join(", ")}`
              : "Not in any routine"}
            {` · ${cfg.sets} × ${timed ? fmtDuration(cfg.goal) : cfg.goal}`}
            {cfg.frozen
              ? timed
                ? " · Target frozen"
                : " · Weight frozen"
              : ""}
          </p>
        )}
        {!run && (t.notes || {})[name] && (
          <div className="ex-note">
            <NoteText text={t.notes[name]} />
          </div>
        )}
        {!run && (
          <div className="more-body ex-actions">
            <ExerciseNote
              name={name}
              S={t}
              update={update}
              addClassName="btn ghost sm"
              addLabel="Add Note"
              addIcon={<Pencil size={14} aria-hidden="true" />}
              asButton
            />
            <button
              className={"btn ghost sm" + (cfg.frozen ? " on" : "")}
              aria-pressed={!!cfg.frozen}
              onClick={() => {
                update((st) => toggleFreeze(st, name));
                notify(
                  cfg.frozen
                    ? `${name} unfrozen.`
                    : `${name} frozen. Its ${timed ? "target" : "weight"} won't go up until you unfreeze it.`,
                );
              }}
            >
              <Lock size={14} aria-hidden="true" />
              {cfg.frozen ? "Unfreeze" : "Freeze"}
            </button>
            <button
              className={"btn ghost sm" + (editing ? " on" : "")}
              aria-expanded={editing}
              onClick={() => setEditing(!editing)}
            >
              <Settings size={14} aria-hidden="true" />
              {editing ? "Done" : "Edit"}
            </button>
          </div>
        )}
        {run && (
          <div className="more-body ex-actions">
            <button
              className={"btn ghost sm" + (editing ? " on" : "")}
              aria-expanded={editing}
              onClick={() => setEditing(!editing)}
            >
              <Settings size={14} aria-hidden="true" />
              {editing ? "Done" : "Edit Goals"}
            </button>
          </div>
        )}
      </section>
      {editing && run && (
        <section className="card">
          <h2 className="disp">Run Goals</h2>
          <RunGoalsPanel S={t} update={update} />
        </section>
      )}
      {editing && !run && (
        <section className="card">
          <h2 className="disp">Settings</h2>
          <ExerciseSettingsPanel
            hideQuick
            name={name}
            S={t}
            update={update}
            notify={notify}
            onRenamed={(n) => navigate(hrefFor.exercise(n), { replace: true })}
          />
        </section>
      )}
      {sessions.length > 0 && (
        <section className="card">
          <h2 className="disp">History</h2>
          <ExerciseHistory
            name={name}
            S={t}
            update={update}
            colors={chartColors(dark)}
            hideNote
          />
        </section>
      )}
      {medals.length > 0 && (
        <section className="card">
          <h2 className="disp">Medals</h2>
          <MedalBadges medals={medals} run={run} />
        </section>
      )}
    </div>
  );
}
