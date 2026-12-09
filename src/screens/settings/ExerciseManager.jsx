import React, { useState } from "react";
import { CommitField, NumberField } from "../../components/inputs.jsx";
import { DEFAULT_REP_GOAL, MUSCLES } from "../../constants.js";
import {
  DEFAULT_EXERCISE,
  EXERCISE_LIBRARY,
  EXERCISE_TYPES,
} from "../../data/exercises.js";
import { fmtNum } from "../../lib/format.js";
import { ensureDraft } from "../../logic/draft.js";
import {
  allExerciseNames,
  entriesFor,
  getExerciseConfig,
  renameExercise,
  toggleKey,
} from "../../logic/exercises.js";
import {
  describeRunGoals,
  fmtPace,
  mergeRunGoals,
  parseRunTime,
} from "../../logic/runs.js";
import { ChevronDown, ChevronUp, Plus } from "../../ui/icons.jsx";
import { ExerciseNote } from "../today/ExerciseNote.jsx";
import { GoalEditor, HelperMusclePicker } from "./GoalEditor.jsx";

export function ExerciseManager({ S: t, update, notify }) {
  let [a, l] = useState("");
  let [o, u] = useState(null);
  let [i, r] = useState(null);
  let [f, h] = useState(null);
  let c = allExerciseNames(t);
  let p = (d) => Object.keys(t.plan).filter((D) => t.plan[D].includes(d));
  let C = c.filter((d) => d.toLowerCase().includes(a.trim().toLowerCase()));
  let k = t.runGoals || {};
  let v = a.trim().toLowerCase();
  let N = !v || ["run", "cardio"].some((d) => d.includes(v));
  let S = (d) => (D) => {
    let x = parseFloat(D);
    return x > 0 && x <= d ? x : 0;
  };
  let w = (d) =>
    update((D) => ({
      ...D,
      runGoals: mergeRunGoals(D, d),
    }));
  let b = {};
  C.forEach((d) => {
    let D = getExerciseConfig(d, t).muscles[0] || "Other";
    (b[D] = b[D] || []).push(d);
  });
  let L = [...MUSCLES, "Other"].filter((d) => b[d]);
  let U = (d, D) =>
    update((x) =>
      ensureDraft({
        ...x,
        overrides: {
          ...x.overrides,
          [d]: {
            ...(x.overrides[d] || {}),
            ...D,
          },
        },
      }),
    );
  let F = (d, D) => {
    let x = getExerciseConfig(d, t)
      .muscles.slice(1)
      .filter((T) => T !== D);
    U(d, {
      muscles: D ? [D, ...x] : [],
    });
  };
  let z = (d, D) => {
    if (D === "time" || D === "timew") {
      if (getExerciseConfig(d, t).mode === "time") {
        U(d, { weighted: D === "timew" });
        return;
      }
      U(d, {
        mode: "time",
        weighted: D === "timew",
        goal: 30,
        inc: 5,
      });
      return;
    }
    let x = {
      ...DEFAULT_EXERCISE,
      ...(EXERCISE_LIBRARY[d] || {}),
      ...((t.custom || {})[d] || {}),
    };
    U(d, {
      mode: "weight",
      weighted: false,
      goal: x.mode === "time" ? DEFAULT_REP_GOAL : x.goal,
      inc: x.mode === "time" ? 5 : x.inc,
    });
  };
  let H = ({ mode, onPick, hasHistory }) => (
    <div className="field">
      <span>Measured by</span>
      <div className="seg" role="group" aria-label="Measured by">
        {[
          ["weight", "Weight and reps"],
          ["time", "Time"],
          ["timew", "Time and weight"],
        ].map(([T, E]) => (
          <button
            key={T}
            className={"segb" + (mode === T ? " on" : "")}
            aria-pressed={mode === T}
            onClick={() => onPick(T)}
          >
            {E}
          </button>
        ))}
      </div>
      <span className="small muted">
        {mode === "time"
          ? "Hold for seconds, like a plank. Set the goal time below and it grows by the jump each time you hit it on every set."
          : mode === "timew"
            ? "Seconds with a weight, like a farmer carry. Time grows by the jump until it reaches the max, then the weight goes up and the time starts over at the goal."
            : "Lift for reps at a weight."}
        {hasHistory
          ? " Past sessions stay as you logged them, so switching an exercise you've already done can look odd in its history and medals."
          : ""}
      </span>
    </div>
  );
  let W = () => {
    if (!f) {
      return;
    }
    let d = renameExercise(t, f.from, f.text);
    if (d.error) {
      notify(d.error);
      return;
    }
    if (d.same) {
      h(null);
      return;
    }
    update((D) => {
      let x = renameExercise(D, f.from, f.text);
      return x.error ? D : ensureDraft(x.state);
    });
    u(d.name);
    l("");
    h(null);
    notify(`Renamed to ${d.name}.`);
  };
  let $ = () => {
    let d = i.name.trim();
    if (!d) {
      notify("Give the exercise a name.");
      return;
    }
    if (
      d.toLowerCase() === "run" ||
      c.some((T) => T.toLowerCase() === d.toLowerCase())
    ) {
      notify("You already have an exercise with that name.");
      return;
    }
    let D = Object.keys(t.renames || {}).find(
      (T) => T.toLowerCase() === d.toLowerCase(),
    );
    if (D) {
      notify(
        `"${D}" is the original name of "${t.renames[D]}". Pick another name.`,
      );
      return;
    }
    let x = {
      muscles: i.muscle
        ? [i.muscle, ...i.helpers.filter((T) => T !== i.muscle)]
        : [],
      type: i.type,
      sets: i.sets,
      goal: i.goal,
      inc: i.inc,
      ...(i.mode === "time" || i.mode === "timew"
        ? {
            mode: "time",
            ...(i.mode === "timew" ? { weighted: true } : {}),
          }
        : {}),
    };
    update((T) => {
      let E = {
        ...T,
        custom: {
          ...T.custom,
          [d]: x,
        },
      };
      if (i.routine && T.plan[i.routine]) {
        E.plan = {
          ...T.plan,
          [i.routine]: [...T.plan[i.routine], d],
        };
      }
      return ensureDraft(E);
    });
    r(null);
    l("");
    u(d);
    notify(`${d} created.`);
  };
  return (
    <React.Fragment>
      <section className="card">
        <h2 className="disp">Your Exercises</h2>
        <p className="muted small sec-intro">
          Tap an exercise to change its main and helper muscles, equipment,
          whether it is measured by weight or by time, sets, goal, jump, or
          note. These are your defaults. To use a different goal for an exercise
          in just one routine, use Change goal in Routines. Add exercises to
          your workouts in Routines.
        </p>
        {i ? (
          <div className="newex">
            <label className="field">
              Name
              <input
                className="inp"
                maxLength={40}
                value={i.name}
                onChange={(d) =>
                  r({
                    ...i,
                    name: d.target.value,
                  })
                }
              />
            </label>
            <H
              mode={i.mode}
              hasHistory={false}
              onPick={(d) =>
                r(
                  d === "time" || d === "timew"
                    ? {
                        ...i,
                        mode: d,
                        goal: 30,
                        inc: 5,
                        type: d === "timew" ? "Dumbbell" : "Bodyweight",
                        muscle: i.muscle,
                      }
                    : {
                        ...i,
                        mode: d,
                        goal: 12,
                        inc: 5,
                        type: "Dumbbell",
                      },
                )
              }
            />
            <div className="exgrid">
              <label className="field">
                Main muscle
                <select
                  className="inp"
                  value={i.muscle}
                  onChange={(d) =>
                    r({
                      ...i,
                      muscle: d.target.value,
                      helpers: i.helpers.filter((D) => D !== d.target.value),
                    })
                  }
                >
                  {MUSCLES.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                  <option value="">Not counted</option>
                </select>
              </label>
              <label className="field">
                Equipment
                <select
                  className="inp"
                  value={i.type}
                  onChange={(d) =>
                    r({
                      ...i,
                      type: d.target.value,
                    })
                  }
                >
                  {EXERCISE_TYPES.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
            </div>
            <HelperMusclePicker
              main={i.muscle}
              helpers={i.helpers}
              onChange={(d) =>
                r({
                  ...i,
                  helpers: d,
                })
              }
            />
            <div className="exgrid3">
              <NumberField
                label="Sets"
                value={i.sets}
                min={1}
                max={10}
                onCommit={(d) =>
                  r({
                    ...i,
                    sets: d,
                  })
                }
              />
              {i.mode === "time" || i.mode === "timew" ? (
                <React.Fragment>
                  <NumberField
                    label="Goal time (sec)"
                    value={i.goal}
                    min={5}
                    max={600}
                    onCommit={(d) =>
                      r({
                        ...i,
                        goal: d,
                      })
                    }
                  />
                  <NumberField
                    label="Jump (sec)"
                    value={i.inc}
                    min={1}
                    max={60}
                    onCommit={(d) =>
                      r({
                        ...i,
                        inc: d,
                      })
                    }
                  />
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <NumberField
                    label="Goal reps"
                    value={i.goal}
                    min={1}
                    max={50}
                    onCommit={(d) =>
                      r({
                        ...i,
                        goal: d,
                      })
                    }
                  />
                  <NumberField
                    label="Jump (lb)"
                    value={i.inc}
                    min={0.5}
                    max={50}
                    inputMode="decimal"
                    onCommit={(d) =>
                      r({
                        ...i,
                        inc: d,
                      })
                    }
                  />
                </React.Fragment>
              )}
            </div>
            <label className="field">
              Add to a routine (optional)
              <select
                className="inp"
                value={i.routine}
                onChange={(d) =>
                  r({
                    ...i,
                    routine: d.target.value,
                  })
                }
              >
                <option value="">Not yet</option>
                {Object.keys(t.plan).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <div className="row">
              <button className="btn sm" onClick={$}>
                Create exercise
              </button>
              <button className="btn sm ghost" onClick={() => r(null)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            className="btn sm"
            onClick={() =>
              r({
                name: "",
                muscle: "Chest",
                type: "Dumbbell",
                mode: "weight",
                sets: 3,
                goal: 12,
                inc: 5,
                routine: "",
                helpers: [],
              })
            }
          >
            <Plus size={16} aria-hidden="true" />
            {" Create a new exercise"}
          </button>
        )}
        {!i && (
          <React.Fragment>
            <label
              className="field"
              style={{
                marginTop: 12,
              }}
            >
              Search
              <input
                className="inp"
                type="search"
                value={a}
                onChange={(d) => l(d.target.value)}
                placeholder={`${c.length} exercises`}
              />
            </label>
            {C.length === 0 && !N && (
              <p className="muted small">No exercises match.</p>
            )}
            {N && (
              <div>
                <p className="exgroup">Cardio</p>
                <div className={"exrow" + (o === "Run" ? " open" : "")}>
                  <button
                    className="exhead"
                    aria-expanded={o === "Run"}
                    onClick={() => u(o === "Run" ? null : "Run")}
                  >
                    <span className="exh-text">
                      <span className="small strong">Run</span>
                      <span className="small muted">{describeRunGoals(k)}</span>
                    </span>
                    {o === "Run" ? (
                      <ChevronUp size={18} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={18} aria-hidden="true" />
                    )}
                  </button>
                  {o === "Run" && (
                    <div className="expanel">
                      <p className="small muted">
                        Runs are logged as a distance and a time. Every goal
                        here is optional, and an empty box means no goal. Your
                        progress shows on the Run card on Today.
                      </p>
                      <p className="small strong">Distance</p>
                      <div className="exgrid">
                        <CommitField
                          label="Target distance (mi)"
                          value={k.dist}
                          parse={S(100)}
                          show={fmtNum}
                          placeholder="none"
                          onCommit={(d) =>
                            w({
                              dist: d,
                            })
                          }
                        />
                        <CommitField
                          label="Added each run (mi)"
                          value={k.step}
                          parse={S(5)}
                          show={fmtNum}
                          placeholder="0.1"
                          onCommit={(d) =>
                            w({
                              step: d,
                            })
                          }
                        />
                      </div>
                      <p className="small strong">Time goal</p>
                      <div className="exgrid">
                        <CommitField
                          label="Distance (mi)"
                          value={k.tDist}
                          parse={S(100)}
                          show={fmtNum}
                          placeholder="none"
                          onCommit={(d) =>
                            w({
                              tDist: d,
                            })
                          }
                        />
                        <CommitField
                          label="Time (mm:ss)"
                          value={k.tTime}
                          parse={(d) => {
                            let D = parseRunTime(d);
                            return D > 0 && D <= 1440 ? D : 0;
                          }}
                          show={fmtPace}
                          placeholder="none"
                          inputMode="text"
                          onCommit={(d) =>
                            w({
                              tTime: d,
                            })
                          }
                        />
                      </div>
                      <p className="small strong">Each week</p>
                      <div className="exgrid">
                        <CommitField
                          label="Runs per week"
                          value={k.wRuns}
                          parse={S(14)}
                          show={fmtNum}
                          placeholder="none"
                          inputMode="numeric"
                          onCommit={(d) =>
                            w({
                              wRuns: d,
                            })
                          }
                        />
                        <CommitField
                          label="Miles per week"
                          value={k.wMiles}
                          parse={S(500)}
                          show={fmtNum}
                          placeholder="none"
                          onCommit={(d) =>
                            w({
                              wMiles: d,
                            })
                          }
                        />
                      </div>
                      {Object.keys(k).length > 0 && (
                        <button
                          className="link"
                          onClick={() =>
                            update((d) => ({
                              ...d,
                              runGoals: {},
                            }))
                          }
                        >
                          Clear all run goals
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
            {L.map((d) => (
              <div key={d}>
                <p className="exgroup">{d}</p>
                {b[d].map((D) => {
                  let x = getExerciseConfig(D, t);
                  let T = p(D);
                  let E = o === D;
                  return (
                    <div className={"exrow" + (E ? " open" : "")} key={D}>
                      <button
                        className="exhead"
                        aria-expanded={E}
                        onClick={() => u(E ? null : D)}
                      >
                        <span className="exh-text">
                          <span className="small strong">{D}</span>
                          <span className="small muted">
                            {x.mode === "time" ? "Timed" : x.type}
                            {". "}
                            {T.length
                              ? "In " + T.join(", ")
                              : "Not in a routine"}
                            {x.frozen ? ". Frozen" : ""}
                          </span>
                        </span>
                        {E ? (
                          <ChevronUp size={18} aria-hidden="true" />
                        ) : (
                          <ChevronDown size={18} aria-hidden="true" />
                        )}
                      </button>
                      {E && (
                        <div className="expanel">
                          <div className="exren">
                            {f && f.from === D ? (
                              <React.Fragment>
                                <div className="row">
                                  <input
                                    className="inp grow"
                                    maxLength={40}
                                    value={f.text}
                                    onChange={(I) =>
                                      h({
                                        ...f,
                                        text: I.target.value,
                                      })
                                    }
                                    onKeyDown={(I) => {
                                      if (I.key === "Enter") {
                                        W();
                                      }
                                    }}
                                    aria-label="New exercise name"
                                  />
                                  <button className="btn sm" onClick={W}>
                                    Save
                                  </button>
                                  <button
                                    className="btn sm ghost"
                                    onClick={() => h(null)}
                                  >
                                    Cancel
                                  </button>
                                </div>
                                <p className="small muted">
                                  Everything follows the new name: your logged
                                  sessions, routines, goals, notes and medals.
                                  {EXERCISE_LIBRARY[D] && !(t.custom || {})[D]
                                    ? ` The original name, ${D}, is hidden. Rename it back to restore it.`
                                    : ""}
                                </p>
                              </React.Fragment>
                            ) : (
                              <button
                                className="link"
                                onClick={() =>
                                  h({
                                    from: D,
                                    text: D,
                                  })
                                }
                              >
                                Rename
                              </button>
                            )}
                          </div>
                          <div className="exgrid">
                            <label className="field">
                              Main muscle
                              <select
                                className="inp"
                                value={x.muscles[0] || ""}
                                onChange={(I) => F(D, I.target.value)}
                              >
                                {MUSCLES.map((I) => (
                                  <option key={I}>{I}</option>
                                ))}
                                <option value="">Not counted</option>
                              </select>
                            </label>
                            <label className="field">
                              Equipment
                              <select
                                className="inp"
                                value={
                                  EXERCISE_TYPES.includes(x.type)
                                    ? x.type
                                    : "Other"
                                }
                                onChange={(I) =>
                                  U(D, {
                                    type: I.target.value,
                                  })
                                }
                              >
                                {EXERCISE_TYPES.map((I) => (
                                  <option key={I}>{I}</option>
                                ))}
                              </select>
                            </label>
                          </div>
                          <H
                            mode={
                              x.mode === "time"
                                ? x.weighted
                                  ? "timew"
                                  : "time"
                                : "weight"
                            }
                            hasHistory={entriesFor(t.log, D).length > 0}
                            onPick={(I) => {
                              if (
                                I !==
                                (x.mode === "time"
                                  ? x.weighted
                                    ? "timew"
                                    : "time"
                                  : "weight")
                              ) {
                                z(D, I);
                              }
                            }}
                          />
                          <HelperMusclePicker
                            main={x.muscles[0] || ""}
                            helpers={x.muscles.slice(1)}
                            onChange={(I) =>
                              U(D, {
                                muscles: [x.muscles[0], ...I],
                              })
                            }
                          />
                          <GoalEditor
                            c={x}
                            onSave={(I) => {
                              U(D, I);
                              notify("Saved as the default for " + D + ".");
                            }}
                          >
                            <label className="chk small">
                              <input
                                type="checkbox"
                                checked={!!x.frozen}
                                onChange={() =>
                                  update((I) =>
                                    ensureDraft({
                                      ...I,
                                      frozen: toggleKey(I.frozen, D),
                                    }),
                                  )
                                }
                              />
                              {x.mode === "time"
                                ? "Freeze target"
                                : "Freeze weight"}
                            </label>
                            <div className="exnote">
                              <ExerciseNote name={D} S={t} update={update} />
                            </div>
                          </GoalEditor>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </React.Fragment>
        )}
      </section>
    </React.Fragment>
  );
}
