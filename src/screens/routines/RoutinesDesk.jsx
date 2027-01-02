import { GSelect } from "../../components/PixelSelect.jsx";
import { GbaBar } from "../kaiju/KaijuHome.jsx";
import { DemoLockNote, demoLocked } from "../../logic/demoLock.jsx";
import React, { useMemo, useState } from "react";
import { Modal } from "../../components/Modal.jsx";
import { Switch, SwitchRow } from "../../components/controls.jsx";
import { MUSCLES } from "../../constants.js";
import { fmtNum, formatShortDate, today } from "../../lib/format.js";
import { hrefFor, navigate, slugify } from "../../lib/router.js";
import { useDragList } from "../../lib/useDragList.js";
import { draftHasProgress } from "../../logic/draft.js";
import {
  fmtSets,
  fmtTimedSets,
  getExerciseConfig,
  historyForRoutine,
} from "../../logic/exercises.js";
import { describeNext, suggestFor } from "../../logic/progression.js";
import {
  createRoutine,
  deleteRoutine,
  lastDone,
  renameRoutine,
  reorderRotation,
  rotationOf,
  routineNameTaken,
  setRoutineList,
  toggleRotation,
} from "../../logic/routines.js";
import { ChevronDown, Grip, Lock, Pencil, Plus } from "../../ui/icons.jsx";
import { DayPage } from "../day/DayPage.jsx";
import { ProgramOverview, ProgramPicker } from "./Programs.jsx";
import { RunsSwitch } from "./RoutinesList.jsx";
import {
  AddSheet,
  ExerciseEditor,
  goalText,
  useConfirm,
} from "./RoutinePage.jsx";

// Dates a routine was done, newest first.
function sessionsOf(t, name) {
  let s = new Set();
  (t.workouts || []).forEach((w) => w.day === name && s.add(w.date));
  t.log.forEach((e) => e.rt === name && s.add(e.date));
  return [...s].sort().reverse();
}

function SideRow({ r, n, sel, t, drag }) {
  let len = (t.plan[r] || []).length;
  let d = lastDone(t, r);
  return (
    <div
      ref={drag ? drag.rowRef(r) : undefined}
      style={drag ? drag.offset(r) : undefined}
      className={
        "rt-srow" +
        (sel ? " on" : "") +
        (drag && drag.dragging(r) ? " lifted" : "")
      }
    >
      {drag ? (
        <span {...drag.grip(r)} className="rt-grip" role="button" tabIndex={-1}>
          <Grip size={16} aria-hidden="true" />
        </span>
      ) : (
        <span className="rt-grip" />
      )}
      <a
        href={hrefFor.routine(r)}
        className="rt-sbtn"
        aria-current={sel ? "page" : undefined}
        onClick={(ev) => {
          ev.preventDefault();
          navigate(hrefFor.routine(r), { replace: true });
        }}
      >
        {n != null && <span className="rt-num">{n}</span>}
        <span className="rt-st">
          <b>{r}</b>
          <span className="small muted">
            {`${len} ${len === 1 ? "exercise" : "exercises"}` +
              (d ? " · " + formatShortDate(d) : "")}
          </span>
        </span>
      </a>
    </div>
  );
}

function NewRoutine({ t, update, notify, onClose }) {
  let [form, setForm] = useState({ name: "", from: "", rot: true });
  let create = () => {
    let n = form.name.trim();
    if (!n) return notify("Give the routine a name.");
    if (routineNameTaken(t, n))
      return notify("You already have a routine with that name.");
    update((m) => createRoutine(m, n, form.from, form.rot));
    onClose();
    navigate(hrefFor.routine(n), { replace: true });
  };
  return (
    <div className="stack rt-new">
      <label className="field">
        Name
        <input
          className="inp"
          maxLength={24}
          autoFocus
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && create()}
          placeholder="For example, Arms"
        />
      </label>
      <label className="field">
        Start from
        <GSelect
          className="inp"
          value={form.from}
          onChange={(e) => setForm({ ...form, from: e.target.value })}
        >
          <option value="">An empty routine</option>
          {Object.keys(t.plan).map((r) => (
            <option key={r} value={r}>
              {"A copy of " + r}
            </option>
          ))}
        </GSelect>
      </label>
      <SwitchRow
        label="In rotation"
        on={form.rot}
        onChange={(v) => setForm({ ...form, rot: v })}
      />
      <div className="row">
        <button className="btn sm" onClick={create}>
          Create Routine
        </button>
        <button className="btn sm ghost" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function RoutineName({ name, t, update, notify }) {
  let [text, setText] = useState(null);
  let save = () => {
    if (text == null) return;
    let n = text.trim();
    setText(null);
    if (!n || n === name) return;
    if (routineNameTaken(t, n, name))
      return notify("You already have a routine with that name.");
    update((m) => renameRoutine(m, name, n));
    navigate(hrefFor.routine(n), { replace: true });
  };
  if (text == null)
    return (
      <h1 className="disp rt-title ttl-edit">
        {name}
        <button
          hidden={demoLocked()}
          className="iconbtn sm"
          aria-label={"Rename " + name}
          onClick={() => setText(name)}
        >
          <Pencil size={16} aria-hidden="true" />
        </button>
      </h1>
    );
  return (
    <input
      className="ttl-inp disp rt-title"
      value={text}
      maxLength={24}
      autoFocus
      aria-label="Routine name"
      onChange={(e) => setText(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter") save();
        if (e.key === "Escape") setText(null);
      }}
    />
  );
}

function ExRow({ name, routine, t, update, notify, open, onToggle, drag }) {
  let def = getExerciseConfig(name, t);
  let cfg = getExerciseConfig(name, t, routine);
  let timed = cfg.mode === "time";
  let hist = historyForRoutine(t, name, routine);
  let last = hist[hist.length - 1];
  let next = null;
  try {
    next = describeNext(suggestFor(t, name, routine, today()));
  } catch (e) {
    next = null;
  }
  let [nw, ...why] = next ? next.split(", ") : ["–"];
  return (
    <div
      ref={drag.rowRef(name)}
      style={drag.offset(name)}
      className={
        "rt-ex" + (open ? " open" : "") + (drag.dragging(name) ? " lifted" : "")
      }
    >
      <div className="rt-exrow">
        <span
          {...drag.grip(name)}
          style={demoLocked() ? { visibility: "hidden" } : undefined}
          className="rt-grip"
          role="button"
          tabIndex={-1}
        >
          <Grip size={16} aria-hidden="true" />
        </span>
        <button
          className="rt-exbtn"
          aria-expanded={open}
          disabled={demoLocked()}
          onClick={onToggle}
        >
          <span className="rt-c-nm">
            <b>
              {name}
              {def.frozen && (
                <Lock size={13} className="rx-lock" aria-label="Frozen" />
              )}
            </b>
            <span className="small muted">
              {(def.muscles[0] || "Custom") + " · " + def.type}
            </span>
          </span>
          <span className="rt-c-goal">
            <span className="goalchip">
              {goalText(cfg).replace(/ min$/, "")}
            </span>
          </span>
          <span className="rt-c-last">
            {last ? (
              <React.Fragment>
                <span>
                  {timed
                    ? fmtTimedSets(last.sets)
                    : cfg.mode === "reps"
                      ? last.sets.map((x) => x.r).join(", ") + " reps"
                      : fmtSets(last.sets)}
                </span>
                <span className="small muted">
                  {formatShortDate(last.date)}
                </span>
              </React.Fragment>
            ) : (
              <span className="muted">Not done yet</span>
            )}
          </span>
          <span className="rt-c-next">
            <b>{nw}</b>
            {why.length > 0 && (
              <span className="small muted">{why.join(", ")}</span>
            )}
          </span>
          <ChevronDown size={18} className="rt-chev" aria-hidden="true" />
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

function Detail({ name, t, update, notify, onDay }) {
  let [open, setOpen] = useState(null);
  let [adding, setAdding] = useState(false);
  let [askDel, setAskDel] = useConfirm();
  let list = t.plan[name] || [];
  let drag = useDragList(list, (o) =>
    update((y) => setRoutineList(y, name, o)),
  );
  let inRot = rotationOf(t).includes(name);
  let sessions = useMemo(() => sessionsOf(t, name), [t.log, t.workouts, name]);
  let sets = 0;
  let mus = {};
  list.forEach((ex) => {
    let c = getExerciseConfig(ex, t, name);
    sets += c.sets;
    getExerciseConfig(ex, t).muscles.forEach((m, i) => {
      mus[m] = (mus[m] || 0) + (i === 0 ? c.sets : c.sets / 2);
    });
  });
  let musList = MUSCLES.filter((m) => mus[m]).sort((a, b) => mus[b] - mus[a]);
  let top = Math.max(1, ...musList.map((m) => mus[m]));
  let stat = (label, value) => (
    <div className="rt-stat">
      <span className="small muted">{label}</span>
      <b className="disp">{value}</b>
    </div>
  );
  return (
    <div className="rt-main">
      <DemoLockNote />
      <div className="rt-head">
        <RoutineName name={name} t={t} update={update} notify={notify} />
        <div className="rt-head-r" hidden={demoLocked()}>
          <div className="rt-rot">
            <span>In rotation</span>
            <Switch
              on={inRot}
              onChange={() => update((y) => toggleRotation(y, name))}
              label="In rotation"
            />
          </div>
          <button
            className={"btn ghost sm danger" + (askDel ? " confirm" : "")}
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
              navigate("#/routines", { replace: true });
            }}
          >
            {askDel ? "Click Again to Delete" : "Delete"}
          </button>
        </div>
      </div>
      <div className="rt-stats">
        {stat("Exercises", list.length)}
        {stat("Sets per Workout", sets)}
        {stat("Times Done", sessions.length)}
        {stat("Last Done", sessions[0] ? formatShortDate(sessions[0]) : "–")}
      </div>
      <div className="rt-grid">
        <section className="card rt-excard">
          <div className="card-head">
            <h2 className="disp">Exercises</h2>
            <button
              hidden={demoLocked()}
              className="btn sm"
              onClick={() => setAdding(true)}
            >
              <Plus size={14} aria-hidden="true" />
              Add Exercise
            </button>
          </div>
          {list.length ? (
            <React.Fragment>
              <div className="rt-cols small muted" aria-hidden="true">
                <span>Exercise</span>
                <span>Target</span>
                <span>Last Time</span>
                <span>Next Time</span>
                <span />
              </div>
              <div className="rt-exlist">
                {drag.order.map((ex) => (
                  <ExRow
                    key={ex}
                    name={ex}
                    routine={name}
                    t={t}
                    update={update}
                    notify={notify}
                    open={open === ex}
                    onToggle={() => setOpen(open === ex ? null : ex)}
                    drag={drag}
                  />
                ))}
              </div>
            </React.Fragment>
          ) : (
            <p className="muted small">
              No exercises yet. Add some to build this routine.
            </p>
          )}
        </section>
        <div className="rt-aside">
          <section className="card">
            <h2 className="disp">Muscles Worked</h2>
            <p className="small muted rt-note">
              Sets per workout. Secondary muscles count half.
            </p>
            {musList.length ? (
              musList.map((m) => (
                <div key={m} className="rt-mus">
                  <span>{m}</span>
                  <span className="rt-mbar">
                    <i style={{ width: (mus[m] / top) * 100 + "%" }} />
                  </span>
                  <b>{fmtNum(mus[m])}</b>
                </div>
              ))
            ) : (
              <p className="muted small">Nothing yet.</p>
            )}
          </section>
          <section className="card">
            <h2 className="disp">Recent Sessions</h2>
            {sessions.length ? (
              sessions.slice(0, 8).map((d) => {
                let n = t.log.filter(
                  (e) => e.date === d && (!e.rt || e.rt === name),
                ).length;
                return (
                  <a
                    key={d}
                    className="home-li"
                    href={hrefFor.day(d)}
                    onClick={(ev) => {
                      ev.preventDefault();
                      onDay(d);
                    }}
                  >
                    <span className="strong">{formatShortDate(d)}</span>
                    <span className="muted">
                      {`${n} ${n === 1 ? "exercise" : "exercises"}`}
                    </span>
                  </a>
                );
              })
            ) : (
              <p className="muted small">Not done yet.</p>
            )}
          </section>
        </div>
      </div>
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

// Desktop Routines: every routine on the left, the chosen one on the right.
export function RoutinesDesk({ slug, overview, S: t, update, notify }) {
  let rot = rotationOf(t);
  let others = Object.keys(t.plan).filter((r) => !rot.includes(r));
  let drag = useDragList(rot, (o) => update((y) => reorderRotation(y, o)));
  let [creating, setCreating] = useState(false);
  let [dayOpen, setDayOpen] = useState(null);
  let name =
    (slug && Object.keys(t.plan).find((r) => slugify(r) === slug)) ||
    rot[0] ||
    Object.keys(t.plan)[0];
  let tabs = (
    <div className="gba-tabs rtd-tabs" role="group" aria-label="Show">
      {[
        ["ROUTINES", "#/routines", !overview],
        ["PROGRAMS", "#/routines/overview", !!overview],
      ].map(([label, href, on]) => (
        <button
          key={label}
          className={"gba-tab" + (on ? " on" : "")}
          aria-pressed={on}
          onClick={() => navigate(href)}
        >
          {label}
        </button>
      ))}
    </div>
  );
  if (overview)
    return (
      <div className="kj-gba me-gba desk rtd-gba">
        <GbaBar title="PROGRAMS" tab />
        {tabs}
        <div className="md-wrap rt-wrap">
          <aside className="md-side rt-side">
            <ProgramPicker S={t} update={update} notify={notify} noOverview />
          </aside>
          <ProgramOverview S={t} />
        </div>
      </div>
    );
  return (
    <div className="kj-gba me-gba desk rtd-gba">
      <GbaBar title="ROUTINES" tab />
      {tabs}
      <div className="md-wrap rt-wrap">
        <aside className="md-side rt-side">
          <div>
            <div className="rt-sh">
              <span>In Rotation</span>
              {rot.length > 1 && !demoLocked() && <span>Drag to Reorder</span>}
            </div>
            <div className="rt-slist">
              {drag.order.map((r, i) => (
                <SideRow
                  key={r}
                  r={r}
                  n={i + 1}
                  sel={r === name}
                  t={t}
                  drag={demoLocked() ? undefined : drag}
                />
              ))}
              {!rot.length && (
                <p className="small muted rt-empty">No routines in rotation.</p>
              )}
            </div>
          </div>
          {others.length > 0 && (
            <div>
              <div className="rt-sh">
                <span>Not in Rotation</span>
              </div>
              <div className="rt-slist">
                {others.map((r) => (
                  <SideRow key={r} r={r} sel={r === name} t={t} />
                ))}
              </div>
            </div>
          )}
          <button
            hidden={demoLocked()}
            className="dash-btn"
            onClick={() => setCreating(true)}
          >
            <Plus size={16} aria-hidden="true" />
            New Routine
          </button>
          <RunsSwitch S={t} update={update} />
        </aside>
        {name ? (
          <Detail
            key={name}
            name={name}
            t={t}
            update={update}
            notify={notify}
            onDay={setDayOpen}
          />
        ) : (
          <p className="muted">No routines yet.</p>
        )}
        {creating && (
          <Modal title="New Routine" onClose={() => setCreating(false)}>
            <NewRoutine
              t={t}
              update={update}
              notify={notify}
              onClose={() => setCreating(false)}
            />
          </Modal>
        )}
        {dayOpen && (
          <Modal title={dayOpen} hideTitle onClose={() => setDayOpen(null)}>
            <DayPage
              key={dayOpen}
              date={dayOpen}
              S={t}
              update={update}
              notify={notify}
              onDate={setDayOpen}
              only={name ? [...sessionsOf(t, name)].sort() : null}
            />
          </Modal>
        )}
      </div>
    </div>
  );
}
