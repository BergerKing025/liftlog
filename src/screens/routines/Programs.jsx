import { GSelect } from "../../components/PixelSelect.jsx";
import { demoLocked } from "../../logic/demoLock.jsx";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Modal } from "../../components/Modal.jsx";
import { SwitchRow } from "../../components/controls.jsx";
import {
  PROGRAM_TEMPLATES,
  canSwitchProgram,
  createProgram,
  deleteProgram,
  programName,
  programNameTaken,
  renameProgram,
  switchProgram,
} from "../../logic/programs.js";
import { ChevronRight, Pencil, Plus } from "../../ui/icons.jsx";
import { DEFAULT_WEEKLY_SET_GOALS, MUSCLES } from "../../constants.js";
import { getExerciseConfig } from "../../logic/exercises.js";
import { rotationOf } from "../../logic/routines.js";
import { navigate } from "../../lib/router.js";

const countRoutines = (p) => {
  let n = Object.keys(p.plan || {}).length;
  return `${n} ${n === 1 ? "routine" : "routines"}`;
};

function NameEdit({ value, onSave, onCancel }) {
  let [text, setText] = useState(value);
  return (
    <input
      className="inp pg-inp"
      value={text}
      maxLength={32}
      autoFocus
      aria-label="Program name"
      onChange={(e) => setText(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={() => onSave(text)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onSave(text);
        if (e.key === "Escape") onCancel();
      }}
    />
  );
}

function NewProgram({ t, update, notify, onClose }) {
  let [form, setForm] = useState({
    name: "",
    from: PROGRAM_TEMPLATES[0].id,
    now: true,
  });
  let tpl = PROGRAM_TEMPLATES.find((x) => x.id === form.from);
  let create = () => {
    let n = form.name.trim() || (tpl ? tpl.label : "");
    if (!n) return notify("Give the program a name.");
    if (programNameTaken(t, n))
      return notify("You already have a program with that name.");
    if (form.now && !canSwitchProgram(t))
      return notify("Finish today's workout before switching programs.");
    update((m) => {
      let y = createProgram(m, n, form.from);
      return form.now
        ? switchProgram(y, y.programs[y.programs.length - 1].id)
        : y;
    });
    notify(form.now ? `Switched to ${n}.` : `Saved ${n}.`);
    onClose();
  };
  return (
    <div className="stack">
      <label className="field">
        Name
        <input
          className="inp"
          maxLength={32}
          autoFocus
          value={form.name}
          placeholder={tpl ? tpl.label : "For example, Summer Cut"}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && create()}
        />
      </label>
      <label className="field">
        Start from
        <GSelect
          className="inp"
          value={form.from}
          onChange={(e) => setForm({ ...form, from: e.target.value })}
        >
          {PROGRAM_TEMPLATES.map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
            </option>
          ))}
          <option value="copy">{`A copy of ${programName(t)}`}</option>
          <option value="empty">An empty program</option>
        </GSelect>
      </label>
      {tpl && <p className="small muted pg-blurb">{tpl.blurb}</p>}
      <SwitchRow
        label="Switch to it now"
        on={form.now}
        onChange={(v) => setForm({ ...form, now: v })}
      />
      <div className="row">
        <button className="btn sm" onClick={create}>
          Create Program
        </button>
        <button className="btn sm ghost" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}

// The current program and the saved ones, with switching. Switching keeps
// all history; the old program is saved so you can switch back.
export function ProgramPicker({ S: t, update, notify, noOverview }) {
  let [editing, setEditing] = useState(null);
  let [ask, setAsk] = useState(null);
  let [adding, setAdding] = useState(false);
  useEffect(() => {
    if (!ask) return;
    let id = setTimeout(() => setAsk(null), 4000);
    return () => clearTimeout(id);
  }, [ask]);
  let saved = t.programs || [];
  let save = (id, cur) => (text) => {
    let n = text.trim();
    setEditing(null);
    if (!n || n === cur) return;
    if (programNameTaken(t, n, id))
      return notify("You already have a program with that name.");
    update((m) => renameProgram(m, id, n));
  };
  let cur = programName(t);
  return (
    <div className="pg">
      <div className="rt-sh">
        <span>Program</span>
      </div>
      <div className="pg-cur">
        {editing === "current" ? (
          <NameEdit
            value={cur}
            onSave={save("current", cur)}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <React.Fragment>
            <span className="pg-nm">
              <b>{cur}</b>
              <span className="small muted">
                {countRoutines(t) + " · Current"}
              </span>
            </span>
            <button
              hidden={demoLocked()}
              className="iconbtn sm"
              aria-label={"Rename " + cur}
              onClick={() => setEditing("current")}
            >
              <Pencil size={15} aria-hidden="true" />
            </button>
          </React.Fragment>
        )}
      </div>
      {saved.map((p) => (
        <div key={p.id} className="pg-row">
          {editing === p.id ? (
            <NameEdit
              value={p.name}
              onSave={save(p.id, p.name)}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <React.Fragment>
              <span className="pg-nm">
                <b>{p.name}</b>
                <span className="small muted">{countRoutines(p)}</span>
              </span>
              <div className="pg-acts" hidden={demoLocked()}>
                <button
                  className={
                    "btn sm" + (ask === "sw" + p.id ? " confirm" : " ghost")
                  }
                  onClick={() => {
                    if (!canSwitchProgram(t))
                      return notify(
                        "Finish today's workout before switching programs.",
                      );
                    if (ask !== "sw" + p.id) return setAsk("sw" + p.id);
                    update((m) => switchProgram(m, p.id));
                    setAsk(null);
                    notify(`Switched to ${p.name}. ${cur} is saved.`);
                  }}
                >
                  {ask === "sw" + p.id ? "Confirm" : "Switch"}
                </button>
                <button
                  className={
                    "btn sm danger" +
                    (ask === "del" + p.id ? " confirm" : " ghost")
                  }
                  aria-label={"Delete " + p.name}
                  onClick={() => {
                    if (ask !== "del" + p.id) return setAsk("del" + p.id);
                    update((m) => deleteProgram(m, p.id));
                    setAsk(null);
                    notify(`Deleted ${p.name}.`);
                  }}
                >
                  {ask === "del" + p.id ? "Confirm" : "Delete"}
                </button>
              </div>
            </React.Fragment>
          )}
        </div>
      ))}
      {!noOverview && (
        <a
          className="pg-ov"
          href="#/routines/overview"
          onClick={(ev) => {
            ev.preventDefault();
            navigate("#/routines/overview");
          }}
        >
          <span>Program Overview</span>
          <span className="small muted">Weekly sets per muscle</span>
          <ChevronRight size={16} aria-hidden="true" />
        </a>
      )}
      <button
        hidden={demoLocked()}
        className="dash-btn pg-new"
        onClick={() => setAdding(true)}
      >
        <Plus size={16} aria-hidden="true" />
        New Program
      </button>
      {adding &&
        // Out of the sticky sidebar, so it sits above the page.
        createPortal(
          <Modal title="New Program" onClose={() => setAdding(false)}>
            <NewProgram
              t={t}
              update={update}
              notify={notify}
              onClose={() => setAdding(false)}
            />
          </Modal>,
          document.querySelector(".ll") || document.body,
        )}
    </div>
  );
}

// Weekly sets each muscle gets from a program: every routine's sets
// (secondary muscles count half, like the Muscle Fatigue card) spread over
// the rotation at a given number of workouts a week.
export function programMuscles(t, p, perWeek) {
  let rot = (p.rotation || []).filter((r) => p.plan[r]);
  let tt = { ...t, plan: p.plan, routineOv: p.routineOv || {} };
  let share = rot.length ? perWeek / rot.length : 0;
  let sets = {};
  let hits = {};
  rot.forEach((r) => {
    let seen = new Set();
    p.plan[r].forEach((ex) => {
      if (ex === "Run") return;
      let c = getExerciseConfig(ex, tt, r);
      (getExerciseConfig(ex, tt).muscles || []).forEach((m, i) => {
        sets[m] = (sets[m] || 0) + (i === 0 ? c.sets : c.sets / 2) * share;
        if (i === 0) seen.add(m);
      });
    });
    seen.forEach((m) => (hits[m] = (hits[m] || 0) + share));
  });
  return { sets, hits, rot };
}

const round1 = (n) => Math.round(n * 10) / 10;
const timesWord = (n) => {
  let r = round1(n);
  return r === 1 ? "once" : r === 2 ? "twice" : `${r} times`;
};

export function ProgramOverview({ S: t, back }) {
  let all = [
    {
      id: "current",
      name: programName(t),
      plan: t.plan,
      rotation: rotationOf(t),
      routineOv: t.routineOv,
    },
    ...(t.programs || []),
  ];
  let [pid, setPid] = useState("current");
  let [perWeek, setPerWeek] = useState(t.settings.weeklyGoal || 3);
  let p = all.find((x) => x.id === pid) || all[0];
  let { sets, hits, rot } = programMuscles(t, p, perWeek);
  let other = all.length > 1 && pid === "current" ? null : all[0];
  let cmp =
    other && other.id !== p.id ? programMuscles(t, other, perWeek).sets : null;
  let goals = t.settings.goals || {};
  let top = Math.max(
    20,
    ...MUSCLES.map(
      (m) => (goals[m] || DEFAULT_WEEKLY_SET_GOALS[m] || [0, 0])[1],
    ),
    ...Object.values(sets),
  );
  let total = Object.values(sets).reduce((a, b) => a + b, 0);
  return (
    <div className="stack pov">
      {back}
      <section className="card">
        <div className="pov-head">
          <h1 className="disp pov-title">Program Overview</h1>
          <div className="pov-wk">
            <span className="small muted">Workouts a week</span>
            <div className="seg">
              {[2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  className={"segb" + (n === perWeek ? " on" : "")}
                  aria-pressed={n === perWeek}
                  onClick={() => setPerWeek(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
        {all.length > 1 && (
          <div className="seg pov-progs">
            {all.map((x) => (
              <button
                key={x.id}
                className={"segb" + (x.id === p.id ? " on" : "")}
                aria-pressed={x.id === p.id}
                onClick={() => setPid(x.id)}
              >
                {x.name + (x.id === "current" ? " (current)" : "")}
              </button>
            ))}
          </div>
        )}
        <p className="small pov-stats">
          {`${rot.length} ${rot.length === 1 ? "routine" : "routines"} · each about ${timesWord(perWeek / Math.max(1, rot.length))} a week · about ${Math.round(total)} sets a week`}
        </p>
        <p className="small muted pov-note">
          {all.length > 1
            ? `Secondary muscles count half. Shaded band: your weekly goal. Dashed mark: ${all[0].name}, when viewing another program.`
            : "Secondary muscles count half. Shaded band: your weekly goal."}
        </p>
        <div className="pov-cols small muted" aria-hidden="true">
          <span>Muscle</span>
          <span>Sets a week</span>
          <span>Sets</span>
          <span>Per week</span>
        </div>
        <div className="bars pov-bars">
          {MUSCLES.map((m) => {
            let v = sets[m] || 0;
            let g = goals[m] || DEFAULT_WEEKLY_SET_GOALS[m] || [0, 0];
            let cls = v < g[0] ? "low" : v <= g[1] ? "ok" : "high";
            return (
              <div className="pov-row" key={m}>
                <span className="small bar-l">{m}</span>
                <div
                  className="bar-track"
                  aria-label={`${m}: ${round1(v)} sets a week, goal ${g[0]} to ${g[1]}`}
                >
                  <div
                    className="band"
                    style={{
                      left: (g[0] / top) * 100 + "%",
                      width: ((g[1] - g[0]) / top) * 100 + "%",
                    }}
                  />
                  <div
                    className={"bar-fill " + cls}
                    style={{ width: Math.min(100, (v / top) * 100) + "%" }}
                  />
                  {cmp && (
                    <div
                      className="pov-cmp"
                      style={{
                        left: Math.min(100, ((cmp[m] || 0) / top) * 100) + "%",
                      }}
                    />
                  )}
                </div>
                <span className="small bar-v">
                  {round1(v)}
                  <span className="muted goalr">{` of ${g[0]} to ${g[1]}`}</span>
                </span>
                <span className="small pov-x">
                  {hits[m] ? `${round1(hits[m])}×` : "–"}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
