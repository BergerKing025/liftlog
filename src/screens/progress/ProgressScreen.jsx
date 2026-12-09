import React, { useEffect, useMemo, useState } from "react";
import { hrefFor } from "../../lib/router.js";
import { KindChip } from "../../components/KindChip.jsx";
import { DEFAULT_WEEKLY_SET_GOALS, MUSCLES } from "../../constants.js";
import {
  fmtDuration,
  fmtHoldTimes,
  fmtNum,
  fmtThousands,
  formatShortDate,
  niceTicks,
  parseDate,
  today,
} from "../../lib/format.js";
import {
  entriesFor,
  fmtSets,
  getExerciseConfig,
  loggedExerciseNames,
  makeDeloadFilter,
  realSets,
} from "../../logic/exercises.js";
import { daysSinceTrained, muscleFatigue } from "../../logic/fatigue.js";
import { avgReps, avgWeight, suggestFor } from "../../logic/progression.js";
import {
  fmtPace,
  hitsDistanceGoal,
  hitsTimeGoal,
  runMinutes,
  suggestRun,
} from "../../logic/runs.js";
import { weeklySetsByMuscle } from "../../logic/schedule.js";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "../../ui/charts.jsx";
import { ExerciseHistory } from "../exercise/ExerciseHistory.jsx";
import { BodyWeightCard } from "./BodyWeightCard.jsx";
import { MuscleMap } from "./MuscleMap.jsx";

export function ProgressScreen({ S: t, dark, update, notify }) {
  let l = today();
  let o = dark
    ? {
        grid: "#2C3832",
        tick: "#9AA8A0",
        bar: "#E9EEEA",
        line: "#7DB6EA",
        cursor: "#232E28",
        dot: "#5F7384",
      }
    : {
        grid: "#D3DAD4",
        tick: "#5C6A62",
        bar: "#18231E",
        line: "#2F5E8C",
        cursor: "#E3E8E3",
        dot: "#8FA0AE",
      };
  let u = t.settings.histRoutines === true;
  let i = useMemo(() => loggedExerciseNames(t, u), [t.log, t.plan, u]);
  let r = useMemo(() => loggedExerciseNames(t, false), [t.log]);
  let f = useMemo(() => loggedExerciseNames(t, true).length, [t.log, t.plan]);
  let [h, c] = useState("");
  useEffect(() => {
    if (h && !i.includes(h)) {
      c("");
    }
  }, [i, h]);
  let D = weeklySetsByMuscle(t, l);
  let x = t.settings.goals || DEFAULT_WEEKLY_SET_GOALS;
  let T =
    Math.max(
      1,
      ...MUSCLES.map((E) =>
        Math.max(D[E] || 0, (x[E] || DEFAULT_WEEKLY_SET_GOALS[E] || [0, 0])[1]),
      ),
    ) * 1.2;
  return (
    <div className="stack">
      <h1 className="sr-only">Progress</h1>
      <section className="card">
        <div className="card-head">
          <h2 className="disp">Exercise History</h2>
          <label className="chk small histfilter">
            <input
              type="checkbox"
              checked={u}
              onChange={() =>
                update((E) => ({
                  ...E,
                  settings: {
                    ...E.settings,
                    histRoutines: !u,
                  },
                }))
              }
            />
            Routines only
          </label>
        </div>
        <label className="field">
          Exercise
          <select className="inp" value={h} onChange={(E) => c(E.target.value)}>
            <option value="">Choose an exercise</option>
            {i.map((E) => (
              <option key={E}>{E}</option>
            ))}
          </select>
        </label>
        {u && i.length === 0 && (
          <p className="muted small">
            None of the exercises in your routines have been logged yet. Untick
            Routines only to see everything you have logged.
          </p>
        )}
        {h && (
          <a className="link ex-open" href={hrefFor.exercise(h)}>
            Open {h} page
          </a>
        )}
        {h && <ExerciseHistory name={h} S={t} update={update} colors={o} />}
      </section>
      <section className="card">
        <h2 className="disp">Muscle Fatigue</h2>
        <p className="muted small">
          How fatigued each muscle is right now. It counts your sets and how
          long ago you did them: harder sessions take longer to recover from,
          and sessions close together stack up. Tap a muscle for details.
        </p>
        <MuscleMap
          wk={D}
          goals={x}
          fat={muscleFatigue(t, l)}
          last={daysSinceTrained(t, l)}
        />
        <details className="more mm-numbers">
          <summary>Sets per muscle</summary>
          <p className="muted small">
            The shaded band is your weekly goal for each muscle. Change the
            goals in Settings.
          </p>
          <div className="bars">
            {MUSCLES.map((E) => {
              let I = D[E] || 0;
              let Z = x[E] || DEFAULT_WEEKLY_SET_GOALS[E] || [0, 0];
              let ae = I < Z[0] ? "low" : I <= Z[1] ? "ok" : "high";
              return (
                <div className="bar-row" key={E}>
                  <span className="small bar-l">{E}</span>
                  <div
                    className="bar-track"
                    aria-label={`${E}: ${fmtNum(I)} sets, goal ${Z[0]} to ${Z[1]}`}
                  >
                    <div
                      className="band"
                      style={{
                        left: (Z[0] / T) * 100 + "%",
                        width: ((Z[1] - Z[0]) / T) * 100 + "%",
                      }}
                    />
                    <div
                      className={"bar-fill " + ae}
                      style={{
                        width: Math.min(100, (I / T) * 100) + "%",
                      }}
                    />
                  </div>
                  <span className="small bar-v">
                    {fmtNum(I)}
                    <span className="muted goalr">
                      {" of "}
                      {Z[0]}
                      {" to "}
                      {Z[1]}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </details>
      </section>
      <BodyWeightCard S={t} update={update} notify={notify} C={o} />
    </div>
  );
}
