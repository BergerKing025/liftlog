import React, { useEffect, useMemo, useState } from "react";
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
import { ExerciseNote } from "../today/ExerciseNote.jsx";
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
  let p = h === "Run";
  let [C, k] = useState("b");
  let [v, N] = useState(false);
  useEffect(() => {
    k(h === "Run" ? "a" : "b");
    N(false);
  }, [h]);
  let S = entriesFor(t.log, h);
  let isDeload = makeDeloadFilter(t);
  let hasDeload = !p && S.some(isDeload);
  let w = !!h && !p && getExerciseConfig(h, t).mode === "time";
  let b = S.map((E) =>
    p
      ? {
          d: formatShortDate(E.date),
          a: E.sets[0].w,
          b: +runMinutes(E.sets[0]).toFixed(1),
        }
      : w
        ? {
            d: formatShortDate(E.date),
            a: +avgReps(E).toFixed(1),
            b: realSets(E.sets).reduce((I, Z) => I + Z.r, 0),
            deload: isDeload(E),
          }
        : {
            d: formatShortDate(E.date),
            a: avgWeight(E),
            b: E.sets.reduce((I, Z) => I + (Z.r > 0 ? Z.r * Z.w : 0), 0),
            deload: isDeload(E),
          },
  );
  // Trend line: average of the last TREND_N non-deload sessions (up to and
  // including this one). Deload sessions get no trend point, so the line
  // runs straight past them.
  const TREND_N = 3;
  let kept = [];
  b.forEach((pt) => {
    if (pt.deload) return;
    kept.push(pt);
    let last = kept.slice(-TREND_N);
    pt.ta = +(last.reduce((n, q) => n + q.a, 0) / last.length).toFixed(1);
    pt.tb = +(last.reduce((n, q) => n + q.b, 0) / last.length).toFixed(1);
  });
  let L = p
    ? {
        a: "Distance (mi)",
        b: "Time (min)",
      }
    : w
      ? {
          a: "Average Hold (sec)",
          b: "Total Time per Session (sec)",
        }
      : {
          a: "Average Weight (lb)",
          b: "Volume per Session (lb)",
        };
  let U = p
    ? C === "a"
      ? 0.1
      : 1
    : w
      ? C === "a"
        ? 5
        : 10
      : C === "a"
        ? 5
        : 100;
  let F = b.map((E) => E[C]);
  let z = F.length ? niceTicks(Math.min(...F), Math.max(...F), U) : [0, 1];
  let H = getExerciseConfig(h, t);
  let W = p ? null : suggestFor(t, h, null, l);
  let $ = b[0];
  let d = b[b.length - 1];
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
          <React.Fragment>
            <div className="seg" role="tablist">
              {(p ? ["a", "b"] : ["b", "a"]).map((E) => (
                <button
                  key={E}
                  role="tab"
                  aria-selected={C === E}
                  className={"segb" + (C === E ? " on" : "")}
                  onClick={() => k(E)}
                >
                  {L[E]}
                </button>
              ))}
            </div>
            <div
              style={{
                width: "100%",
                height: 210,
              }}
            >
              <ResponsiveContainer>
                <LineChart
                  data={b}
                  margin={{
                    top: 10,
                    right: 12,
                    bottom: 0,
                    left: -4,
                  }}
                >
                  <CartesianGrid stroke={o.grid} vertical={false} />
                  <XAxis
                    dataKey="d"
                    tick={{
                      fontSize: 11,
                      fill: o.tick,
                    }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    ticks={z}
                    domain={[z[0], z[z.length - 1]]}
                    tickFormatter={(E) => fmtThousands(E)}
                    tick={{
                      fontSize: 11,
                      fill: o.tick,
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey={C}
                    name={L[C]}
                    stroke="none"
                    dot={{
                      r: 3.5,
                      fill: o.dot,
                    }}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey={"t" + C}
                    name="Trend"
                    stroke={o.line}
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="muted small chart-key">
              {`Dots are sessions. The line averages your last ${TREND_N} sessions`}
              {hasDeload ? ", leaving out deloads (hollow dots)." : "."}
            </p>
            {!p && (
              <div className="hist-note">
                <ExerciseNote name={h} S={t} update={update} />
              </div>
            )}
            <h3 className="disp tbl-h">
              Every Session ({S.length}
              {")"}
            </h3>
            <div className="tablewrap">
              <table className="hist">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>{p ? "Distance" : "Sets"}</th>
                    <th className="num">
                      {p ? "Time" : w ? "Avg sec" : "Avg lb"}
                    </th>
                    <th className="num">
                      {p ? "Pace" : w ? "Total" : "Volume"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...S]
                    .reverse()
                    .slice(0, v ? void 0 : 12)
                    .map((E, I) => {
                      let Z = S.length - 1 - I;
                      let ae = Z > 0 ? S[Z - 1] : null;
                      let Q = realSets(E.sets);
                      let de = parseDate(E.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                      if (p) {
                        let te = E.sets[0];
                        let me = runMinutes(te);
                        return (
                          <tr key={E.id}>
                            <td>{de}</td>
                            <td>
                              {fmtNum(te.w)}
                              {" mi"}
                              {(hitsTimeGoal(t.runGoals, te) ||
                                hitsDistanceGoal(t.runGoals, te)) && (
                                <React.Fragment>
                                  {" "}
                                  <span className="tag tag-good">Goal hit</span>
                                </React.Fragment>
                              )}
                            </td>
                            <td className="num">
                              {me > 0 ? fmtPace(me) : "-"}
                            </td>
                            <td className="num">
                              {me > 0 && te.w > 0
                                ? fmtPace(me / te.w) + " /mi"
                                : "-"}
                            </td>
                          </tr>
                        );
                      }
                      let be = w
                        ? fmtHoldTimes(Q.map((te) => te.r))
                        : fmtSets(Q);
                      let j =
                        Q.length >= H.sets && Q.every((te) => te.r >= H.goal);
                      let X =
                        ae &&
                        (w
                          ? avgReps(E) > avgReps(ae)
                          : avgWeight(E) > avgWeight(ae));
                      let ee = E.sets.reduce(
                        (te, me) => te + (me.r > 0 ? me.r * me.w : 0),
                        0,
                      );
                      return (
                        <tr key={E.id}>
                          <td>{de}</td>
                          <td>
                            {be}
                            {isDeload(E) && (
                              <span className="tag tag-deload">Deload</span>
                            )}
                            {j && (
                              <span className="tag tag-good">Goal hit</span>
                            )}
                            {X && (
                              <span className="tag tag-heavy">
                                {w ? "Longer" : "Heavier"}
                              </span>
                            )}
                          </td>
                          <td className="num">
                            {fmtNum(w ? +avgReps(E).toFixed(1) : avgWeight(E))}
                          </td>
                          <td className="num">
                            {w
                              ? fmtDuration(
                                  realSets(E.sets).reduce(
                                    (te, me) => te + me.r,
                                    0,
                                  ),
                                )
                              : fmtThousands(ee)}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
            <div className="hist-foot">
              {S.length > 12 && (
                <button className="btn ghost sm" onClick={() => N(!v)}>
                  {v ? "Show Fewer" : `Show All ${S.length} Sessions`}
                </button>
              )}
              {$ && (
                <p className="small muted">
                  {S.length}
                  {" sessions. "}
                  {p ? "Distance" : w ? "Average hold" : "Average weight"}
                  {" went from "}
                  {fmtNum($.a)}
                  {" to "}
                  {fmtNum(d.a)}
                  {"."}
                </p>
              )}
              {W && (
                <div className="why">
                  <KindChip kind={W.kind} timed={w} />
                  <p className="small">
                    <span className="strong">
                      {w
                        ? `Next time: ${fmtDuration(W.target)} on every set.`
                        : `Next time: ${W.weight == null ? "pick a weight" : fmtNum(W.weight) + " lb"}, goal ${H.goal} on every set.`}
                    </span>
                    {W.why ? " " + W.why : ""}
                  </p>
                </div>
              )}
              {p && <p className="small">{suggestRun(t, l).why}</p>}
            </div>
          </React.Fragment>
        )}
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
