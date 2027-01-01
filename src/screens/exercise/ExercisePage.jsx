import { GbaBar } from "../kaiju/KaijuHome.jsx";
import { TypeChip } from "../kaiju/KaijuArt.jsx";
import React, { useMemo, useState } from "react";
import { MedalBadges } from "../../components/MedalBadges.jsx";
import { fmtDuration } from "../../lib/format.js";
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
} from "../../logic/exercises.js";
import { computeMedals } from "../../logic/medals.js";
import { chartColors } from "../../styles/theme.js";
import { ChevronLeft, Lock, Pencil, Settings } from "../../ui/icons.jsx";
import { Modal } from "../../components/Modal.jsx";
import { ensureDraft } from "../../logic/draft.js";
import { renameExercise } from "../../logic/exercises.js";
import { ExerciseNote, NoteText } from "../today/ExerciseNote.jsx";
import { ExerciseHistory } from "./ExerciseHistory.jsx";

export const findExerciseBySlug = (t, slug) =>
  [...new Set([...allExerciseNames(t), ...loggedExerciseNames(t), "Run"])].find(
    (n) => slugify(n) === slug,
  ) || null;

// Everything about one exercise: history, medals and its settings.
export function ExercisePage({ slug, S: t, update, notify, dark, onClose }) {
  let [editing, setEditing] = useState(false);
  let modal = !!onClose;
  let desk = t.settings.layout === "desktop" && !modal;
  let name = findExerciseBySlug(t, slug);
  let medals = useMemo(
    () => (name ? computeMedals(t).filter((m) => m.name === name) : []),
    [t.log, t.baselines, t.settings.profile, t.custom, t.overrides, name],
  );
  let back = (
    <button
      className="back"
      onClick={() =>
        goBack(
          hrefFor.tab(t.settings.layout === "desktop" ? "home" : "exercises"),
        )
      }
    >
      <ChevronLeft size={20} aria-hidden="true" />
      Back
    </button>
  );
  if (!name) {
    let body = (
      <section className="card">
        <h1 className="disp page-title">Exercise not found</h1>
        <p className="muted small">It may have been renamed or deleted.</p>
      </section>
    );
    if (modal)
      return (
        <Modal title="Exercise" onClose={onClose} wide>
          {body}
        </Modal>
      );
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
  let sessions = entriesFor(t.log, name);
  let routines = Object.keys(t.plan || {}).filter((r) =>
    t.plan[r].includes(name),
  );
  let goBackTo = () =>
    goBack(hrefFor.tab(t.settings.layout === "desktop" ? "home" : "exercises"));
  let page = (
    <div className={"kj-gba me-gba exp-gba" + (desk ? " desk" : "")}>
      {!modal && <GbaBar title={name.toUpperCase()} onBack={goBackTo} />}
      <section className="card exp-head">
        {!run && (
          <div className="exp-types">
            {(cfg.muscles.length ? cfg.muscles : ["Custom"]).map((m) => (
              <TypeChip key={m} type={m} small />
            ))}
            <span className="kj-type sm exp-equip">{cfg.type}</span>
            {timed && <span className="kj-type sm exp-equip">Timed</span>}
            {cfg.mode === "reps" && (
              <span className="kj-type sm exp-equip">Reps only</span>
            )}
          </div>
        )}
        {medals.length > 0 && (
          <div className="ex-medals">
            <MedalBadges medals={medals} run={run} />
          </div>
        )}
        {!run && (
          <p className="muted small ex-meta">
            {routines.length
              ? `In ${routines.join(", ")}`
              : "Not in any routine"}
            {` · ${cfg.sets} × ${timed ? fmtDuration(cfg.goal) : cfg.goal}${cfg.mode === "reps" ? " reps" : ""}`}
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
                    : `${name} frozen. Its ${timed || cfg.mode === "reps" ? "target" : "weight"} won't go up until you unfreeze it.`,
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
              {editing && !desk ? "Done" : "Edit"}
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
              {editing && !desk ? "Done" : "Edit Goals"}
            </button>
          </div>
        )}
      </section>
      {editing && run && !desk && (
        <section className="card">
          <h2 className="disp">Run Goals</h2>
          <RunGoalsPanel S={t} update={update} />
        </section>
      )}
      {editing && !run && !desk && (
        <section className="card">
          <h2 className="disp">Settings</h2>
          <ExerciseSettingsPanel
            renameTick={modal ? 0 : undefined}
            hideQuick
            name={name}
            S={t}
            update={update}
            notify={notify}
            onRenamed={(n) => navigate(hrefFor.exercise(n), { replace: true })}
          />
        </section>
      )}
      {editing && desk && (
        <Modal
          title={run ? "Run Goals" : name}
          heading={
            run ? undefined : (
              <EditableName
                name={name}
                S={t}
                update={update}
                notify={notify}
                onRenamed={(n) =>
                  navigate(hrefFor.exercise(n), { replace: true })
                }
              />
            )
          }
          onClose={() => setEditing(false)}
        >
          {run ? (
            <RunGoalsPanel S={t} update={update} />
          ) : (
            <ExerciseSettingsPanel
              renameTick={0}
              hideQuick
              name={name}
              S={t}
              update={update}
              notify={notify}
              onRenamed={(n) =>
                navigate(hrefFor.exercise(n), { replace: true })
              }
            />
          )}
        </Modal>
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
    </div>
  );
  if (!modal) return page;
  return (
    <Modal
      title={name}
      wide
      onClose={onClose}
      heading={
        run ? undefined : (
          <EditableName
            name={name}
            S={t}
            update={update}
            notify={notify}
            onRenamed={(n) => navigate(hrefFor.exercise(n), { replace: true })}
          />
        )
      }
    >
      {page}
    </Modal>
  );
}

// Dialog title that turns into a text box for renaming the exercise.
function EditableName({ name, S: t, update, notify, onRenamed }) {
  let [text, setText] = useState(null);
  let save = () => {
    if (text == null) return;
    let r = renameExercise(t, name, text);
    if (r.error) {
      notify(r.error);
      return;
    }
    setText(null);
    if (r.same) return;
    update((st) => {
      let x = renameExercise(st, name, text);
      return x.error ? st : ensureDraft(x.state);
    });
    onRenamed(r.name);
    notify(`Renamed to ${r.name}.`);
  };
  if (text == null)
    return (
      <span className="ttl-edit">
        {name}
        <button
          className="iconbtn sm"
          aria-label={"Rename " + name}
          onClick={() => setText(name)}
        >
          <Pencil size={16} aria-hidden="true" />
        </button>
      </span>
    );
  return (
    <input
      className="ttl-inp disp"
      value={text}
      maxLength={40}
      autoFocus
      aria-label="Exercise name"
      onChange={(e) => setText(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter") save();
        if (e.key === "Escape") {
          e.stopPropagation();
          e.nativeEvent.stopImmediatePropagation();
          setText(null);
        }
      }}
    />
  );
}
