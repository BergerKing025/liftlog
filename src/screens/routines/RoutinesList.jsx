import { GSelect } from "../../components/PixelSelect.jsx";
import { DemoLockNote, demoLocked } from "../../logic/demoLock.jsx";
import React, { useState } from "react";
import { formatShortDate } from "../../lib/format.js";
import { hrefFor, navigate } from "../../lib/router.js";
import { useDragList } from "../../lib/useDragList.js";
import {
  createRoutine,
  lastDone,
  reorderRotation,
  rotationOf,
  routineNameTaken,
} from "../../logic/routines.js";
import { ChevronRight, Grip, Plus } from "../../ui/icons.jsx";
import { SwitchRow } from "../../components/controls.jsx";
import { ProgramPicker } from "./Programs.jsx";

// Settings > Routines: every routine, in rotation order.
export function RoutinesList({ S: t, update, notify }) {
  let rot = rotationOf(t);
  let others = Object.keys(t.plan).filter((r) => !rot.includes(r));
  let drag = useDragList(rot, (o) => update((y) => reorderRotation(y, o)));
  let [form, setForm] = useState(null);
  let sub = (r) => {
    let n = (t.plan[r] || []).length;
    let d = lastDone(t, r);
    return (
      `${n} ${n === 1 ? "exercise" : "exercises"}` +
      (d ? " · Last done " + formatShortDate(d) : "")
    );
  };
  let row = (r, draggable) => (
    <div
      key={r}
      ref={draggable ? drag.rowRef(r) : undefined}
      style={draggable ? drag.offset(r) : undefined}
      className={"rrow" + (draggable && drag.dragging(r) ? " lifted" : "")}
    >
      {draggable && !demoLocked() && (
        <span {...drag.grip(r)} role="button" tabIndex={-1}>
          <Grip size={18} aria-hidden="true" />
        </span>
      )}
      <button
        className="rrow-main"
        onClick={() => navigate(hrefFor.routine(r))}
      >
        <span className="grow">
          <span className="rr-nm">{r}</span>
          <span className="rr-sub">{sub(r)}</span>
        </span>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
  let create = () => {
    let n = form.name.trim();
    if (!n) return notify("Give the routine a name.");
    if (routineNameTaken(t, n))
      return notify("You already have a routine with that name.");
    update((m) => createRoutine(m, n, form.from, form.rot));
    setForm(null);
    navigate(hrefFor.routine(n));
  };
  return (
    <React.Fragment>
      <h1 className="disp page-title rl-title">Routines</h1>
      <DemoLockNote />
      <section className="card pg-card">
        <ProgramPicker S={t} update={update} notify={notify} />
      </section>
      {rot.length > 0 && (
        <React.Fragment>
          <div className="sec-h">
            <span>In Rotation</span>
            {rot.length > 1 && !demoLocked() && <span>Drag to Reorder</span>}
          </div>
          <div className="rlist">{drag.order.map((r) => row(r, true))}</div>
        </React.Fragment>
      )}
      {others.length > 0 && (
        <React.Fragment>
          <div className="sec-h">
            <span>Not in Rotation</span>
          </div>
          <div className="rlist">{others.map((r) => row(r, false))}</div>
        </React.Fragment>
      )}
      {demoLocked() ? null : form ? (
        <section className="card newroutine">
          <h2 className="disp">New Routine</h2>
          <label className="field">
            Name
            <input
              className="inp"
              maxLength={24}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
            <button className="btn sm ghost" onClick={() => setForm(null)}>
              Cancel
            </button>
          </div>
        </section>
      ) : (
        <button
          className="dash-btn"
          onClick={() => setForm({ name: "", from: "", rot: true })}
        >
          <Plus size={16} aria-hidden="true" />
          New Routine
        </button>
      )}
    </React.Fragment>
  );
}
