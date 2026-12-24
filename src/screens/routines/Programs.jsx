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
import { Pencil, Plus } from "../../ui/icons.jsx";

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
        <select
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
        </select>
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
export function ProgramPicker({ S: t, update, notify }) {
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
              <button
                className="pg-nm pg-nmbtn"
                onClick={() => setEditing(p.id)}
                aria-label={"Rename " + p.name}
              >
                <b>{p.name}</b>
                <span className="small muted">{countRoutines(p)}</span>
              </button>
              <div className="pg-acts">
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
                  {ask === "sw" + p.id ? "Tap to Switch" : "Switch"}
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
                  {ask === "del" + p.id ? "Tap to Delete" : "Delete"}
                </button>
              </div>
            </React.Fragment>
          )}
        </div>
      ))}
      <button className="dash-btn pg-new" onClick={() => setAdding(true)}>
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
