import { GSelect } from "../../components/PixelSelect.jsx";
import React, { useEffect, useState } from "react";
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
  canReuseName,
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

const H = ({ mode, onPick }) => (
  <div className="field">
    <span>Measured by</span>
    <div className="seg" role="group" aria-label="Measured by">
      {[
        ["weight", "Weight and reps"],
        ["reps", "Reps only"],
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
  </div>
);

// Form for making a new exercise. `routine` preselects a routine to add it to.
export function NewExerciseForm({
  S: t,
  update,
  notify,
  routine,
  onDone,
  onCancel,
}) {
  let c = allExerciseNames(t);
  let [i, r] = useState({
    name: "",
    muscle: "Chest",
    type: "Dumbbell",
    mode: "weight",
    sets: 3,
    goal: 12,
    inc: 5,
    routine: routine || "",
    helpers: [],
  });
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
    let reuse = D && canReuseName(t, D);
    if (D && !reuse) {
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
        : i.mode === "reps"
          ? { mode: "reps" }
          : {}),
      ...(reuse ? { std: "none" } : {}),
    };
    update((T) => {
      let E = {
        ...T,
        custom: {
          ...T.custom,
          [d]: x,
        },
      };
      if (reuse) {
        E.renames = { ...T.renames };
        delete E.renames[D];
      }
      if (i.routine && T.plan[i.routine]) {
        E.plan = {
          ...T.plan,
          [i.routine]: [...T.plan[i.routine], d],
        };
      }
      return ensureDraft(E);
    });
    notify(`${d} created.`);
    onDone && onDone(d);
  };
  return (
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
              : d === "reps"
                ? {
                    ...i,
                    mode: d,
                    goal: 12,
                    inc: 2,
                    type: "Bodyweight",
                  }
                : {
                    ...i,
                    mode: d,
                    goal: 12,
                    inc: 5,
                    type: i.type === "Bodyweight" ? "Dumbbell" : i.type,
                  },
          )
        }
      />
      <div className="exgrid">
        <label className="field">
          Main muscle
          <GSelect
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
          </GSelect>
        </label>
        <label className="field">
          Equipment
          <GSelect
            className="inp"
            value={i.type}
            onChange={(d) =>
              r({
                ...i,
                type: d.target.value,
                // Bodyweight in a weight mode means reps only.
                ...(d.target.value === "Bodyweight" && i.mode === "weight"
                  ? { mode: "reps", inc: 2 }
                  : {}),
              })
            }
          >
            {EXERCISE_TYPES.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </GSelect>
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
              label={i.mode === "reps" ? "Jump (reps)" : "Jump (lb)"}
              value={i.inc}
              min={i.mode === "reps" ? 1 : 0.5}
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
        Add to a routine
        <GSelect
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
        </GSelect>
      </label>
      <div className="row">
        <button className="btn sm" onClick={$}>
          Create exercise
        </button>
        <button className="btn sm ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

// Goals for runs: distance, a time goal and weekly targets.
export function RunGoalsPanel({ S: t, update }) {
  let k = t.runGoals || {};
  let S = (d) => (D) => {
    let x = parseFloat(D);
    return x > 0 && x <= d ? x : 0;
  };
  let w = (d) =>
    update((D) => ({
      ...D,
      runGoals: mergeRunGoals(D, d),
    }));
  return (
    <div className="expanel">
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
  );
}

// Settings for one exercise: name, muscles, equipment, how it's measured,
// sets/goal/jump, freeze and note. Used in Exercises and on the exercise page.
export function ExerciseSettingsPanel({
  hideQuick,
  name: D,
  S: t,
  update,
  notify,
  onRenamed,
  renameTick,
}) {
  let [f, h] = useState(null);
  // A pencil outside the panel (the dialog title) can open the rename box.
  useEffect(() => {
    if (renameTick) h({ from: D, text: D });
  }, [renameTick]);
  let x = getExerciseConfig(D, t);
  let T = Object.keys(t.plan).filter((r) => t.plan[r].includes(D));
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
    if (D === "reps") {
      U(d, {
        mode: "reps",
        weighted: false,
        goal: x.mode === "time" ? DEFAULT_REP_GOAL : x.goal,
        inc: 2,
      });
      return;
    }
    U(d, {
      mode: "weight",
      weighted: false,
      goal: x.mode === "time" ? DEFAULT_REP_GOAL : x.goal,
      inc: x.mode === "time" ? 5 : x.inc,
    });
  };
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
    if (onRenamed) {
      onRenamed(d.name);
    }
    h(null);
    notify(`Renamed to ${d.name}.`);
  };
  return (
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
                autoFocus={renameTick !== undefined}
              />
              <button className="btn sm" onClick={W}>
                Save
              </button>
              <button className="btn sm ghost" onClick={() => h(null)}>
                Cancel
              </button>
            </div>
          </React.Fragment>
        ) : renameTick !== undefined ? null : (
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
          <GSelect
            className="inp"
            value={x.muscles[0] || ""}
            onChange={(I) => F(D, I.target.value)}
          >
            {MUSCLES.map((I) => (
              <option key={I}>{I}</option>
            ))}
            <option value="">Not counted</option>
          </GSelect>
        </label>
        <label className="field">
          Equipment
          <GSelect
            className="inp"
            value={EXERCISE_TYPES.includes(x.type) ? x.type : "Other"}
            onChange={(I) =>
              U(D, {
                type: I.target.value,
              })
            }
          >
            {EXERCISE_TYPES.map((I) => (
              <option key={I}>{I}</option>
            ))}
          </GSelect>
        </label>
      </div>
      <H
        mode={
          x.mode === "time"
            ? x.weighted
              ? "timew"
              : "time"
            : x.mode === "reps"
              ? "reps"
              : "weight"
        }
        onPick={(I) => {
          if (
            I !==
            (x.mode === "time"
              ? x.weighted
                ? "timew"
                : "time"
              : x.mode === "reps"
                ? "reps"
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
        {!hideQuick && (
          <React.Fragment>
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
              {x.mode === "time" || x.mode === "reps"
                ? "Freeze target"
                : "Freeze weight"}
            </label>
            <div className="exnote">
              <ExerciseNote name={D} S={t} update={update} />
            </div>
          </React.Fragment>
        )}
      </GoalEditor>
    </div>
  );
}
