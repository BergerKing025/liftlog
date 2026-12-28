import React, { useEffect, useState } from "react";
import { NumberField } from "../../components/inputs.jsx";
import { MUSCLES } from "../../constants.js";

import { timedMax, timedWeightJump } from "../../logic/progression.js";

// Sets, goal and jump for an exercise. Timed exercises that also track
// weight get a max time and a weight jump too.
export function GoalEditor({ c, onSave, children }) {
  let a = c.mode === "time";
  let tw = a && !!c.weighted;
  let fromCfg = () => ({
    sets: c.sets,
    goal: c.goal,
    inc: c.inc,
    ...(tw ? { maxTime: timedMax(c), wInc: timedWeightJump(c) } : {}),
  });
  let [l, o] = useState(fromCfg);
  useEffect(() => {
    o(fromCfg());
  }, [c.sets, c.goal, c.inc, c.mode, c.weighted, c.maxTime, c.wInc]);
  let u = JSON.stringify(l) !== JSON.stringify(fromCfg());
  let set = (k) => (i) => o((r) => ({ ...r, [k]: i }));
  return (
    <React.Fragment>
      <div className="exgrid3">
        <NumberField
          label="Sets"
          value={l.sets}
          min={1}
          max={10}
          onCommit={set("sets")}
        />
        {a ? (
          <React.Fragment>
            <NumberField
              label="Goal time (sec)"
              value={l.goal}
              min={5}
              max={600}
              onCommit={set("goal")}
            />
            <NumberField
              label="Jump (sec)"
              value={l.inc}
              min={1}
              max={60}
              onCommit={set("inc")}
            />
          </React.Fragment>
        ) : (
          <React.Fragment>
            <NumberField
              label="Goal reps"
              value={l.goal}
              min={1}
              max={50}
              onCommit={set("goal")}
            />
            <NumberField
              label={c.mode === "reps" ? "Jump (reps)" : "Jump (lb)"}
              value={l.inc}
              min={c.mode === "reps" ? 1 : 0.5}
              max={50}
              inputMode="decimal"
              onCommit={set("inc")}
            />
          </React.Fragment>
        )}
      </div>
      {tw && (
        <div className="exgrid3">
          <NumberField
            label="Max time (sec)"
            value={l.maxTime}
            min={10}
            max={1200}
            onCommit={set("maxTime")}
          />
          <NumberField
            label="Weight jump (lb)"
            value={l.wInc}
            min={0.5}
            max={50}
            inputMode="decimal"
            onCommit={set("wInc")}
          />
        </div>
      )}
      {children}
      {u && (
        <div className="row">
          <button className="btn sm" onClick={() => onSave(l)}>
            Save
          </button>
          <button className="btn sm ghost" onClick={() => o(fromCfg())}>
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
