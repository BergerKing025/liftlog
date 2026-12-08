import React, { useEffect, useState } from "react";
import { NumberField } from "../../components/inputs.jsx";
import { MUSCLES } from "../../constants.js";

export function GoalEditor({ c, onSave, children }) {
  let a = c.mode === "time";
  let [l, o] = useState({
    sets: c.sets,
    goal: c.goal,
    inc: c.inc,
  });
  useEffect(() => {
    o({
      sets: c.sets,
      goal: c.goal,
      inc: c.inc,
    });
  }, [c.sets, c.goal, c.inc, c.mode]);
  let u = l.sets !== c.sets || l.goal !== c.goal || l.inc !== c.inc;
  return (
    <React.Fragment>
      <div className="exgrid3">
        <NumberField
          label="Sets"
          value={l.sets}
          min={1}
          max={10}
          onCommit={(i) =>
            o((r) => ({
              ...r,
              sets: i,
            }))
          }
        />
        {a ? (
          <React.Fragment>
            <NumberField
              label="Goal time (sec)"
              value={l.goal}
              min={5}
              max={600}
              onCommit={(i) =>
                o((r) => ({
                  ...r,
                  goal: i,
                }))
              }
            />
            <NumberField
              label="Jump (sec)"
              value={l.inc}
              min={1}
              max={60}
              onCommit={(i) =>
                o((r) => ({
                  ...r,
                  inc: i,
                }))
              }
            />
          </React.Fragment>
        ) : (
          <React.Fragment>
            <NumberField
              label="Goal reps"
              value={l.goal}
              min={1}
              max={50}
              onCommit={(i) =>
                o((r) => ({
                  ...r,
                  goal: i,
                }))
              }
            />
            <NumberField
              label="Jump (lb)"
              value={l.inc}
              min={0.5}
              max={50}
              inputMode="decimal"
              onCommit={(i) =>
                o((r) => ({
                  ...r,
                  inc: i,
                }))
              }
            />
          </React.Fragment>
        )}
      </div>
      {children}
      {u && (
        <div className="row">
          <button className="btn sm" onClick={() => onSave(l)}>
            Save
          </button>
          <button
            className="btn sm ghost"
            onClick={() =>
              o({
                sets: c.sets,
                goal: c.goal,
                inc: c.inc,
              })
            }
          >
            Cancel
          </button>
        </div>
      )}
    </React.Fragment>
  );
}

export function HelperMusclePicker({ main, helpers, onChange }) {
  return main ? (
    <div className="field">
      <span>Helper muscles</span>
      <div className="pills" role="group" aria-label="Helper muscles">
        {MUSCLES.filter((a) => a !== main).map((a) => {
          let l = helpers.includes(a);
          return (
            <button
              key={a}
              className={"pill" + (l ? " on" : "")}
              aria-pressed={l}
              onClick={() =>
                onChange(l ? helpers.filter((o) => o !== a) : [...helpers, a])
              }
            >
              {a}
            </button>
          );
        })}
      </div>
      <span className="small muted">
        Each helper counts as half a set in Sets per Muscle.
      </span>
    </div>
  ) : (
    <p className="small muted">Pick a main muscle to add helper muscles.</p>
  );
}
