import { DemoLockNote, demoLocked } from "../../logic/demoLock.jsx";
import React, { useEffect, useState } from "react";
import { Stepper, Switch, SwitchRow } from "../../components/controls.jsx";
import { MUSCLES } from "../../constants.js";
import { fmtDuration, formatShortDate, today } from "../../lib/format.js";
import { goBack, hrefFor, navigate, slugify } from "../../lib/router.js";
import { useDragList } from "../../lib/useDragList.js";
import { toggleFreeze } from "../../logic/draft.js";
import { draftHasProgress } from "../../logic/draft.js";
import {
  allExerciseNames,
  clearRoutineOverride,
  getExerciseConfig,
  setRoutineOverride,
} from "../../logic/exercises.js";
import {
  deleteRoutine,
  renameRoutine,
  rotationOf,
  routineNameTaken,
  setRoutineList,
  toggleRotation,
} from "../../logic/routines.js";
import { deloadAnchor, weeksSinceDeload } from "../../logic/schedule.js";
import {
  Check,
  ChevronLeft,
  Grip,
  Lock,
  Pencil,
  Plus,
  Search,
  X as XIcon,
} from "../../ui/icons.jsx";

// Ask for a second tap within a few seconds.
export function useConfirm() {
  let [ask, setAsk] = useState(null);
  useEffect(() => {
    if (ask == null) return;
    let id = setTimeout(() => setAsk(null), 4000);
    return () => clearTimeout(id);
  }, [ask]);
  return [ask, setAsk];
}

export const goalText = (c) =>
  `${c.sets} × ${c.mode === "time" ? fmtDuration(c.goal) : c.goal}`;

function ExerciseRow({
  name,
  routine,
  S: t,
  update,
  notify,
  open,
  onToggle,
  drag,
}) {
  let def = getExerciseConfig(name, t);
  let cfg = getExerciseConfig(name, t, routine);
  return (
    <div
      ref={drag.rowRef(name)}
      style={drag.offset(name)}
      className={
        "rx" + (open ? " open" : "") + (drag.dragging(name) ? " lifted" : "")
      }
    >
      <div className="rx-head">
        {!demoLocked() && (
          <span {...drag.grip(name)} role="button" tabIndex={-1}>
            <Grip size={18} aria-hidden="true" />
          </span>
        )}
        <button
          className="rx-main"
          aria-expanded={open}
          disabled={demoLocked()}
          onClick={onToggle}
        >
          <span className="grow">
            <span className="rx-nm">
              {name}
              {def.frozen && (
                <Lock size={13} className="rx-lock" aria-label="Frozen" />
              )}
            </span>
            <span className="rx-sub">
              {(def.muscles[0] || "Custom") + " | " + def.type}
            </span>
          </span>
          <span className="goalchip">{goalText(cfg)}</span>
        </button>
      </div>
      {open && (
        <ExerciseEditor
          name={name}
          routine={routine}
          S={t}
          update={update}
          notify={notify}
        />
      )}
    </div>
  );
}

export function ExerciseEditor({ name, routine, S: t, update, notify }) {
  let def = getExerciseConfig(name, t);
  let cfg = getExerciseConfig(name, t, routine);
  let custom = !!((t.routineOv || {})[routine] || {})[name];
  let timed = cfg.mode === "time";
  let [ask, setAsk] = useConfirm();
  let set = (patch) =>
    update((y) => ({
      ...y,
      routineOv: setRoutineOverride(y, routine, name, patch),
    }));
  return (
    <div className="rx-body">
      <div className="g3">
        <Stepper
          label="Sets"
          value={cfg.sets}
          min={1}
          max={10}
          onChange={(v) => set({ sets: v })}
        />
        {timed ? (
          <Stepper
            label="Time (sec)"
            value={cfg.goal}
            min={5}
            max={600}
            step={5}
            onChange={(v) => set({ goal: v })}
          />
        ) : (
          <Stepper
            label="Reps"
            value={cfg.goal}
            min={1}
            max={50}
            onChange={(v) => set({ goal: v })}
          />
        )}
        {timed ? (
          <Stepper
            label="Jump (sec)"
            value={cfg.inc}
            min={1}
            max={60}
            onChange={(v) => set({ inc: v })}
          />
        ) : (
          <Stepper
            label="Jump (lb)"
            value={cfg.inc}
            min={0.5}
            max={50}
            step={2.5}
            onChange={(v) => set({ inc: v })}
          />
        )}
      </div>
      {custom && (
        <p className="small muted rx-note">
          {`Custom for ${routine}. Default is ${goalText(def)}. `}
          <button
            className="link"
            onClick={() =>
              update((y) => ({
                ...y,
                routineOv: clearRoutineOverride(y, routine, name),
              }))
            }
          >
            Reset
          </button>
        </p>
      )}
      <div className="row rx-actions">
        <div className="row rx-left">
          <button
            className="btn ghost sm"
            onClick={() => navigate(hrefFor.exercise(name))}
          >
            Exercise Page
          </button>
          <button
            className={"btn sm" + (def.frozen ? " frz-on" : " ghost")}
            aria-pressed={!!def.frozen}
            onClick={() => update((y) => toggleFreeze(y, name))}
          >
            <Lock size={14} aria-hidden="true" />
            {def.frozen
              ? timed
                ? "Target Frozen"
                : "Weight Frozen"
              : timed
                ? "Freeze Target"
                : "Freeze Weight"}
          </button>
        </div>
        <button
          className={"btn ghost sm danger" + (ask ? " confirm" : "")}
          onClick={() => {
            if (!ask) return setAsk(true);
            setAsk(null);
            update((y) =>
              setRoutineList(
                y,
                routine,
                y.plan[routine].filter((n) => n !== name),
              ),
            );
            notify(`${name} removed from ${routine}.`);
          }}
        >
          <XIcon size={14} aria-hidden="true" />
          {ask ? "Confirm Remove" : "Remove"}
        </button>
      </div>
    </div>
  );
}

export function AddSheet({ S: t, routine, update, onClose }) {
  let [q, setQ] = useState("");
  let [muscle, setMuscle] = useState("All");
  let [added, setAdded] = useState([]);
  let list = t.plan[routine] || [];
  useEffect(() => {
    let b = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = b;
    };
  }, []);
  let names = allExerciseNames(t);
  let main = (n) => getExerciseConfig(n, t).muscles[0] || "Other";
  let present = [...MUSCLES, "Other"].filter((m) =>
    names.some((n) => main(n) === m),
  );
  let s = q.trim().toLowerCase();
  let shown = names.filter(
    (n) =>
      (!s || n.toLowerCase().includes(s)) &&
      (muscle === "All" || main(n) === muscle),
  );
  let groups = present
    .map((m) => [m, shown.filter((n) => main(n) === m)])
    .filter(([, l]) => l.length);
  let tap = (n) => {
    if (list.includes(n)) {
      if (!added.includes(n)) return;
      update((y) =>
        setRoutineList(
          y,
          routine,
          y.plan[routine].filter((x) => x !== n),
        ),
      );
      setAdded(added.filter((x) => x !== n));
    } else {
      update((y) => setRoutineList(y, routine, [...y.plan[routine], n]));
      setAdded([...added, n]);
    }
  };
  return (
    <div
      className="sheet-wrap"
      role="dialog"
      aria-modal="true"
      aria-label={"Add to " + routine}
    >
      <div className="sheet-scrim" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-head">
          <h2 className="disp">{"Add to " + routine}</h2>
          <button className="btn sm" onClick={onClose}>
            Done
          </button>
        </div>
        <label className="ex-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search exercises"
            aria-label="Search exercises"
          />
        </label>
        <div className="pills sheet-pills">
          {["All", ...present].map((m) => (
            <button
              key={m}
              className={"pill" + (muscle === m ? " on" : "")}
              aria-pressed={muscle === m}
              onClick={() => setMuscle(m)}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="sheet-body">
          {groups.map(([m, l]) => (
            <div key={m}>
              <h3 className="ex-grp">{m}</h3>
              {l.map((n) => {
                let on = list.includes(n);
                let locked = on && !added.includes(n);
                return (
                  <button
                    key={n}
                    className="pick"
                    aria-pressed={on}
                    disabled={locked}
                    onClick={() => tap(n)}
                  >
                    <span className="grow">
                      <span className="ex-nm">{n}</span>
                      <span className="ex-sub">
                        {getExerciseConfig(n, t).type}
                      </span>
                    </span>
                    <span
                      className={"addc" + (on ? " on" : "")}
                      aria-hidden="true"
                    >
                      {on ? <Check size={16} /> : <Plus size={16} />}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
          {!groups.length && <p className="muted small">No exercises found.</p>}
          <p className="small muted sheet-foot">
            {"Can't find it? "}
            <button
              className="link"
              onClick={() => {
                onClose();
                navigate(hrefFor.newExercise(routine));
              }}
            >
              Create a new exercise
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function RoutinePage({ slug, S: t, update, notify }) {
  let name = Object.keys(t.plan).find((r) => slugify(r) === slug);
  let [open, setOpen] = useState(null);
  let [renaming, setRenaming] = useState(null);
  let [adding, setAdding] = useState(false);
  let [askDel, setAskDel] = useConfirm();
  let list = name ? t.plan[name] : [];
  let drag = useDragList(list, (o) =>
    update((y) => setRoutineList(y, name, o)),
  );
  let back = () => goBack(hrefFor.settings("routines"));
  if (!name) {
    return (
      <div className="stack">
        <button className="back" onClick={back}>
          <ChevronLeft size={20} aria-hidden="true" />
          Routines
        </button>
        <p className="muted">That routine doesn't exist anymore.</p>
      </div>
    );
  }
  let inRot = rotationOf(t).includes(name);
  let anchor = deloadAnchor(t, name, today());
  let weeks = weeksSinceDeload(t, name, today());
  let saveName = () => {
    let n = (renaming || "").trim();
    if (!n || n === name) return setRenaming(null);
    if (routineNameTaken(t, n, name))
      return notify("You already have a routine with that name.");
    update((m) => renameRoutine(m, name, n));
    setRenaming(null);
    navigate(hrefFor.routine(n), { replace: true });
  };
  return (
    <div className="stack">
      <button className="back" onClick={back}>
        <ChevronLeft size={20} aria-hidden="true" />
        Routines
      </button>
      <DemoLockNote />
      {renaming !== null ? (
        <div className="row">
          <input
            className="inp grow"
            maxLength={24}
            value={renaming}
            autoFocus
            onChange={(e) => setRenaming(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveName()}
            aria-label="Routine name"
          />
          <button className="btn sm" onClick={saveName}>
            Save
          </button>
          <button className="btn sm ghost" onClick={() => setRenaming(null)}>
            Cancel
          </button>
        </div>
      ) : (
        <div className="rp-head">
          <h1 className="disp page-title">{name}</h1>
          {!demoLocked() && (
            <button className="btn ghost sm" onClick={() => setRenaming(name)}>
              <Pencil size={14} aria-hidden="true" />
              Rename
            </button>
          )}
        </div>
      )}
      <section className="card rp-rot">
        {!demoLocked() && (
          <SwitchRow
            label="In rotation"
            on={inRot}
            onChange={() => update((y) => toggleRotation(y, name))}
          />
        )}
        {anchor && anchor.date && (
          <p className="small muted">
            {anchor.source === "deload"
              ? "Last deload: "
              : anchor.source === "vacation"
                ? "Last vacation ended: "
                : "No deload yet. Counting from "}
            {formatShortDate(anchor.date)}
            {` · ${weeks} ${weeks === 1 ? "week" : "weeks"} ago`}
          </p>
        )}
      </section>
      <div>
        <div className="sec-h">
          <span>{`${list.length} ${list.length === 1 ? "Exercise" : "Exercises"}`}</span>
          {list.length > 0 && !demoLocked() && <span>Tap to Edit</span>}
        </div>
        {list.length > 0 && (
          <div className="rlist">
            {drag.order.map((n) => (
              <ExerciseRow
                key={n}
                name={n}
                routine={name}
                S={t}
                update={update}
                notify={notify}
                open={open === n}
                onToggle={() => setOpen(open === n ? null : n)}
                drag={drag}
              />
            ))}
          </div>
        )}
        {!demoLocked() && (
          <button className="dash-btn" onClick={() => setAdding(true)}>
            <Plus size={16} aria-hidden="true" />
            Add Exercise
          </button>
        )}
      </div>
      <button
        hidden={demoLocked()}
        className={"danger-text" + (askDel ? " confirm" : "")}
        onClick={() => {
          if (Object.keys(t.plan).length <= 1)
            return notify("Keep at least one routine.");
          if (t.draft && t.draft.day === name && draftHasProgress(t.draft))
            return notify(
              "Finish today's workout before deleting this routine.",
            );
          if (!askDel) return setAskDel(true);
          update((m) => deleteRoutine(m, name));
          notify(`Deleted ${name}.`);
          navigate(hrefFor.settings("routines"), { replace: true });
        }}
      >
        {askDel ? "Tap Again to Delete" : "Delete Routine"}
      </button>
      {adding && (
        <AddSheet
          S={t}
          routine={name}
          update={update}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  );
}
