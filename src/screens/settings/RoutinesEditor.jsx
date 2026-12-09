import React, { useEffect, useState } from "react";
import { NumberField } from "../../components/inputs.jsx";
import { DEFAULT_ROTATION } from "../../constants.js";
import {
  fmtDuration,
  formatLongDate,
  nowISO,
  today,
} from "../../lib/format.js";
import {
  buildDraft,
  draftHasProgress,
  ensureDraft,
  nextRoutine,
  toggleFreeze,
} from "../../logic/draft.js";
import {
  allExerciseNames,
  clearRoutineOverride,
  copyRoutineOverrides,
  deleteKey,
  getExerciseConfig,
  moveKey,
  omitKey,
  renameKey,
  setRoutineOverride,
} from "../../logic/exercises.js";
import { deloadAnchor, weeksSinceDeload } from "../../logic/schedule.js";
import { ArrowDown, ArrowUp, Plus, X as XIcon } from "../../ui/icons.jsx";

export function RoutinesEditor({ S: t, update, notify, onOpenExercises }) {
  let l = Object.keys(t.plan);
  let [o, u] = useState("Push");
  let i = l.includes(o) ? o : l[0];
  let [r, f] = useState("");
  let [h, c] = useState(null);
  let [p, C] = useState(null);
  let [k, v] = useState(false);
  let [N, S] = useState(null);
  useEffect(() => {
    S(null);
  }, [i]);
  let w = {
    list: t.plan[i] || [],
    rov: (t.routineOv || {})[i] || {},
  };
  let b = i + "|" + JSON.stringify(w);
  let [L, U] = useState(null);
  let F = L && L.key === b ? L.d : w;
  let z = (y) =>
    U((m) => ({
      key: b,
      d: y(m && m.key === b ? m.d : w),
    }));
  let H = JSON.stringify(F) !== JSON.stringify(w);
  let W = () =>
    H
      ? (notify("Save or cancel your changes to " + i + " first."), true)
      : false;
  let $ = F.list;
  let d = {
    ...t,
    routineOv: {
      ...(t.routineOv || {}),
      [i]: F.rov,
    },
  };
  let D = (t.rotation || DEFAULT_ROTATION).includes(i);
  let x = deloadAnchor(t, i, today());
  let T = x && x.date;
  let E = weeksSinceDeload(t, i, today());
  let I = (y) =>
    z((m) => ({
      ...m,
      list: y(m.list),
    }));
  let Z = (y, m) =>
    m({
      ...t,
      routineOv: {
        [i]: y.rov,
      },
    })[i] || {};
  let ae = (y, m) =>
    z((A) => {
      let B = A.list.filter((V, le) => le !== y);
      return {
        list: B,
        rov: B.includes(m) ? A.rov : Z(A, (V) => clearRoutineOverride(V, i, m)),
      };
    });
  let Q = (y, m) =>
    I((A) => {
      let B = [...A];
      let V = y + m;
      if (!(V < 0 || V >= B.length)) {
        [B[y], B[V]] = [B[V], B[y]];
      }
      return B;
    });
  let de = (y, m) =>
    z((A) => ({
      ...A,
      rov: Z(A, (B) => setRoutineOverride(B, i, y, m)),
    }));
  let be = (y) =>
    z((m) => ({
      ...m,
      rov: Z(m, (A) => clearRoutineOverride(A, i, y)),
    }));
  let j = () => {
    update((y) => {
      let m = {
        ...(y.routineOv || {}),
      };
      if (Object.keys(F.rov).length) {
        m[i] = F.rov;
      } else {
        delete m[i];
      }
      return ensureDraft({
        ...y,
        plan: {
          ...y.plan,
          [i]: F.list,
        },
        routineOv: m,
      });
    });
    notify("Saved " + i + ".");
  };
  let X = allExerciseNames(t).filter((y) => !$.includes(y));
  let ee = (y, m) =>
    l.some((A) => A !== m && A.toLowerCase() === y.toLowerCase());
  let te = () => {
    let y = h.name.trim();
    if (!y) {
      notify("Give the routine a name.");
      return;
    }
    if (ee(y)) {
      notify("You already have a routine with that name.");
      return;
    }
    update((m) => {
      let A = h.from && m.plan[h.from] ? [...m.plan[h.from]] : [];
      return ensureDraft({
        ...m,
        plan: {
          ...m.plan,
          [y]: A,
        },
        routineOv: copyRoutineOverrides(m, h.from, y),
        startedAt: {
          ...(m.startedAt || {}),
          [y]: today(),
        },
        rotation: h.rot ? [...(m.rotation || []), y] : m.rotation || [],
      });
    });
    u(y);
    c(null);
  };
  let me = () =>
    update((y) => {
      let m = y.rotation || DEFAULT_ROTATION;
      let A = m.includes(i);
      let B = Object.keys(y.plan);
      let V = {
        ...y,
        rotation: A
          ? m.filter((le) => le !== i)
          : B.filter((le) => le === i || m.includes(le)),
      };
      return A && V.draft && V.draft.day === i && !draftHasProgress(V.draft)
        ? {
            ...V,
            draft: buildDraft(V, nextRoutine(V), V.draft.deload, today()),
          }
        : V;
    });
  let M = () => {
    let y = (p || "").trim();
    if (!y || y === i) {
      C(null);
      return;
    }
    if (ee(y, i)) {
      notify("You already have a routine with that name.");
      return;
    }
    update((m) => {
      let A = {};
      Object.keys(m.plan).forEach((B) => {
        A[B === i ? y : B] = m.plan[B];
      });
      return {
        ...m,
        plan: A,
        routineOv: moveKey(m.routineOv, i, y),
        startedAt: renameKey(m.startedAt, i, y),
        log: m.log.map((B) =>
          B.rt === i
            ? {
                ...B,
                rt: y,
                mt: nowISO(),
              }
            : B,
        ),
        workouts: (m.workouts || []).map((B) =>
          B.day === i
            ? {
                ...B,
                day: y,
              }
            : B,
        ),
        rotation: (m.rotation || []).map((B) => (B === i ? y : B)),
        lastDay: m.lastDay === i ? y : m.lastDay,
        draft:
          m.draft && m.draft.day === i
            ? {
                ...m.draft,
                day: y,
              }
            : m.draft,
      };
    });
    u(y);
    C(null);
  };
  let P = () => {
    if (l.length <= 1) {
      notify("Keep at least one routine.");
      v(false);
      return;
    }
    if (t.draft && t.draft.day === i && draftHasProgress(t.draft)) {
      notify("Finish today's workout before deleting this routine.");
      v(false);
      return;
    }
    let y = l.find((m) => m !== i);
    update((m) => {
      let A = {
        ...m.plan,
      };
      delete A[i];
      let B = (m.rotation || []).filter((V) => V !== i);
      return ensureDraft({
        ...m,
        plan: A,
        routineOv: deleteKey(m.routineOv, i),
        startedAt: omitKey(m.startedAt, i),
        rotation: B,
        lastDay:
          m.lastDay === i ? B[B.length - 1] || Object.keys(A)[0] : m.lastDay,
        draft: m.draft && m.draft.day === i ? null : m.draft,
      });
    });
    u(y);
    v(false);
  };
  return (
    <section className="card">
      <h2 className="disp">Your Routines</h2>
      <p className="muted small">
        {
          "Pick a routine to edit, or build your own. Routines in the rotation take turns as Today's workout and are listed at the top of Today. A routine you take out of the rotation is hidden from Today until you put it back. "
        }
        <button className="link" onClick={onOpenExercises}>
          Edit exercises
        </button>
      </p>
      <div className="pills">
        {l.map((y) => (
          <button
            key={y}
            className={"pill" + (y === i && !h ? " on" : "")}
            onClick={() => {
              if (!(y !== i && W())) {
                c(null);
                u(y);
                C(null);
                v(false);
              }
            }}
          >
            {y}
          </button>
        ))}
        <button
          className={"pill addpill" + (h ? " on" : "")}
          aria-pressed={!!h}
          onClick={() => {
            if (!(!h && W())) {
              c(
                h
                  ? null
                  : {
                      name: "",
                      from: "",
                      rot: false,
                    },
              );
            }
          }}
        >
          <Plus size={14} aria-hidden="true" />
          {" New Routine"}
        </button>
      </div>
      {h && (
        <div className="newex">
          <label className="field">
            Routine name
            <input
              className="inp"
              maxLength={24}
              value={h.name}
              onChange={(y) =>
                c({
                  ...h,
                  name: y.target.value,
                })
              }
              placeholder="For example, Arms"
            />
          </label>
          <label className="field">
            Start from
            <select
              className="inp"
              value={h.from}
              onChange={(y) =>
                c({
                  ...h,
                  from: y.target.value,
                })
              }
            >
              <option value="">An empty routine</option>
              {l.map((y) => (
                <option key={y} value={y}>
                  {"A copy of "}
                  {y}
                </option>
              ))}
            </select>
          </label>
          <label className="chk small">
            <input
              type="checkbox"
              checked={h.rot}
              onChange={(y) =>
                c({
                  ...h,
                  rot: y.target.checked,
                })
              }
            />
            Include it in the rotation
          </label>
          <div className="row">
            <button className="btn sm" onClick={te}>
              Create routine
            </button>
            <button className="btn sm ghost" onClick={() => c(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {!h && (
        <React.Fragment>
          <div className="routine-bar">
            <label className="chk small">
              <input type="checkbox" checked={D} onChange={me} />
              {i}
              {" is in the rotation"}
            </label>
            {!D && (
              <p className="muted small">
                {i}
                {" is hidden from Today. Tick the box to bring it back."}
              </p>
            )}
            {T && (
              <p className="muted small">
                {x.source === "deload"
                  ? `Last deload on ${i}: `
                  : x.source === "vacation"
                    ? "Your last vacation ended "
                    : `No deload on ${i} yet. Counting from `}
                {formatLongDate(T)}
                {" ("}
                {E} {E === 1 ? "week" : "weeks"}
                {" ago)."}
              </p>
            )}
            <span className="routine-links">
              <button
                className="link"
                onClick={() => {
                  if (!(p === null && W())) {
                    C(p === null ? i : null);
                    v(false);
                  }
                }}
              >
                Rename
              </button>
              <button
                className={"link danger" + (k ? " confirm" : "")}
                onClick={() => {
                  if (k) {
                    P();
                  } else {
                    if (W()) {
                      return;
                    }
                    v(true);
                    C(null);
                  }
                }}
              >
                {k ? "Tap again to delete" : "Delete"}
              </button>
            </span>
          </div>
          {p !== null && (
            <div className="row">
              <input
                className="inp grow"
                maxLength={24}
                value={p}
                onChange={(y) => C(y.target.value)}
                aria-label="New routine name"
              />
              <button className="btn sm" onClick={M}>
                Save
              </button>
              <button className="btn sm ghost" onClick={() => C(null)}>
                Cancel
              </button>
            </div>
          )}
          {$.length === 0 && (
            <p
              className="muted small"
              style={{
                marginTop: 10,
              }}
            >
              This routine is empty. Add exercises below.
            </p>
          )}
          {$.map((y, m) => {
            let A = getExerciseConfig(y, t);
            let B = getExerciseConfig(y, d, i);
            let V = !!F.rov[y];
            let le = B.mode === "time";
            let Ne = (se) =>
              `${se.sets} x ${le ? fmtDuration(se.goal) : se.goal}`;
            let ue = (se) => de(y, se);
            return (
              <div className="planrow" key={y + m}>
                <div className="planname">
                  <span className="plan-ex">
                    <span className="small strong">{y}</span>
                    <span className="small muted">
                      {A.muscles[0] || "Custom"}
                      {" / "}
                      {A.type}
                    </span>
                  </span>
                  <span className="plan-btns">
                    <button
                      className="step"
                      aria-label="Move up"
                      onClick={() => Q(m, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      className="step"
                      aria-label="Move down"
                      onClick={() => Q(m, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      className="step"
                      aria-label={"Remove " + y}
                      onClick={() => ae(m, y)}
                    >
                      <XIcon size={14} />
                    </button>
                  </span>
                </div>
                <div className="plan-goal small">
                  <span className={V ? "strong" : "muted"}>
                    {Ne(B)}
                    {V ? ` (default ${Ne(A)})` : ""}
                    {A.frozen
                      ? le
                        ? " \u00B7 Target frozen"
                        : " \u00B7 Weight frozen"
                      : ""}
                  </span>
                  <span className="routine-links">
                    <button
                      className="link"
                      aria-pressed={A.frozen}
                      aria-label={(A.frozen ? "Unfreeze " : "Freeze ") + y}
                      onClick={() => {
                        update((st) => toggleFreeze(st, y));
                        notify(
                          A.frozen
                            ? `${y} unfrozen.`
                            : `${y} frozen. Its ${le ? "target" : "weight"} won't go up until you unfreeze it.`,
                        );
                      }}
                    >
                      {A.frozen ? "Unfreeze" : "Freeze"}
                    </button>
                    <button
                      className="link"
                      aria-expanded={N === y}
                      aria-label={"Change goal for " + y}
                      onClick={() => S(N === y ? null : y)}
                    >
                      {N === y ? "Done" : "Change goal"}
                    </button>
                  </span>
                </div>
                {N === y && (
                  <div className="editbox">
                    <p className="small muted">
                      {"This goal is for "}
                      {y}
                      {" in "}
                      {i}
                      {" only. Your default in Exercises stays "}
                      {Ne(A)}
                      {"."}
                    </p>
                    <div className="exgrid3">
                      <NumberField
                        label="Sets"
                        value={B.sets}
                        min={1}
                        max={10}
                        onCommit={(se) =>
                          ue({
                            sets: se,
                          })
                        }
                      />
                      {le ? (
                        <React.Fragment>
                          <NumberField
                            label="Goal time (sec)"
                            value={B.goal}
                            min={5}
                            max={600}
                            onCommit={(se) =>
                              ue({
                                goal: se,
                              })
                            }
                          />
                          <NumberField
                            label="Jump (sec)"
                            value={B.inc}
                            min={1}
                            max={60}
                            onCommit={(se) =>
                              ue({
                                inc: se,
                              })
                            }
                          />
                        </React.Fragment>
                      ) : (
                        <React.Fragment>
                          <NumberField
                            label="Goal reps"
                            value={B.goal}
                            min={1}
                            max={50}
                            onCommit={(se) =>
                              ue({
                                goal: se,
                              })
                            }
                          />
                          <NumberField
                            label="Jump (lb)"
                            value={B.inc}
                            min={0.5}
                            max={50}
                            inputMode="decimal"
                            onCommit={(se) =>
                              ue({
                                inc: se,
                              })
                            }
                          />
                        </React.Fragment>
                      )}
                    </div>
                    {V && (
                      <button className="link" onClick={() => be(y)}>
                        Use the default
                      </button>
                    )}
                    {V && B.goal !== A.goal && (
                      <p className="small muted">
                        {"Because the "}
                        {le ? "target time" : "rep goal"}
                        {" is different, "}
                        {y}
                        {" keeps its own progress in "}
                        {i}
                        {". The first time, it starts from "}
                        {le ? "this goal" : "the weight you last used"}
                        {"."}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <label className="field">
            {"Add to "}
            {i}
            <select
              className="inp"
              value={r}
              onChange={(y) => {
                if (y.target.value) {
                  I((m) => [...m, y.target.value]);
                }
                f("");
              }}
            >
              <option value="">Choose an exercise</option>
              {X.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
          {H && (
            <div className="row routine-save">
              <button className="btn sm" onClick={j}>
                Save
              </button>
              <button className="btn sm ghost" onClick={() => U(null)}>
                Cancel
              </button>
            </div>
          )}
          <p
            className="muted small"
            style={{
              marginTop: 6,
            }}
          >
            {"Need a different exercise? Create or edit it in "}
            <button className="link" onClick={onOpenExercises}>
              Exercises
            </button>
            {"."}
          </p>
        </React.Fragment>
      )}
    </section>
  );
}
