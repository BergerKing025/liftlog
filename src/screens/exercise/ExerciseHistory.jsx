import React, { useEffect, useState } from "react";
import { hrefFor } from "../../lib/router.js";
import { KindChip } from "../../components/KindChip.jsx";
import {
  fmtDuration,
  fmtHoldTimes,
  fmtNum,
  fmtThousands,
  addDays,
  formatShortDate,
  niceTicks,
  parseDate,
  today,
} from "../../lib/format.js";
import {
  entriesFor,
  fmtSets,
  fmtTimedSets,
  getExerciseConfig,
  makeDeloadFilter,
  realSets,
} from "../../logic/exercises.js";
import {
  avgReps,
  avgWeight,
  mostCommonWeight,
  suggestFor,
} from "../../logic/progression.js";
import {
  fmtPace,
  hitsDistanceGoal,
  hitsTimeGoal,
  runMinutes,
  suggestRun,
} from "../../logic/runs.js";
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

// Graph, all sessions and next-time suggestion for one exercise.
// Used in Progress and on the exercise page.
export function ExerciseHistory({
  name: h,
  S: t,
  update,
  colors: o,
  compact,
  hideNote,
}) {
  let l = today();
  let p = h === "Run";
  let [C, k] = useState("b");
  // Time range for the chart, like the weight and steps charts.
  let [rg, setRg] = useState("84");
  let [v, N] = useState(false);
  useEffect(() => {
    k(h === "Run" ? "a" : "b");
    N(false);
  }, [h]);
  let S = entriesFor(t.log, h);
  let isDeload = makeDeloadFilter(t);
  let hasDeload = !p && S.some(isDeload);
  let w = !!h && !p && getExerciseConfig(h, t).mode === "time";
  // Reps only (bodyweight): charted and listed by reps, no weight.
  let rr = !!h && !p && getExerciseConfig(h, t).mode === "reps";
  let b = S.map((E) =>
    p
      ? {
          d: formatShortDate(E.date),
          date: E.date,
          a: E.sets[0].w,
          b: +runMinutes(E.sets[0]).toFixed(1),
        }
      : w || rr
        ? {
            d: formatShortDate(E.date),
            date: E.date,
            a: +avgReps(E).toFixed(1),
            b: realSets(E.sets).reduce((I, Z) => I + Z.r, 0),
            deload: isDeload(E),
          }
        : {
            d: formatShortDate(E.date),
            date: E.date,
            a: avgWeight(E),
            b: E.sets.reduce((I, Z) => I + (Z.r > 0 ? Z.r * Z.w : 0), 0),
            deload: isDeload(E),
          },
  );
  // Mark sessions where the working weight went up from the last
  // non-deload session.
  if (!p && !w && !rr) {
    let prev = null;
    S.forEach((E, i) => {
      if (b[i].deload) return;
      let top = mostCommonWeight(E.sets);
      if (prev != null && top > prev) b[i].up = top;
      prev = top;
    });
  }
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
      : rr
        ? {
            a: "Average Reps",
            b: "Total Reps per Session",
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
      : rr
        ? C === "a"
          ? 1
          : 5
        : C === "a"
          ? 5
          : 100;
  // Only the sessions in the chosen range are drawn. The trend above was
  // worked out on every session, so the line starts right at the edge.
  let vis =
    rg === "all" ? b : b.filter((E) => E.date >= addDays(l, -Number(rg) + 1));
  // Most recent, trend and change over the range, like the weight card.
  let unit = p ? (C === "a" ? "mi" : "min") : w ? "sec" : rr ? "reps" : "lb";
  let trended = b.filter((E) => E["t" + C] != null);
  let lastPt = b[b.length - 1];
  let lastTrend = trended[trended.length - 1];
  let startTrend =
    rg === "all"
      ? trended[0]
      : [...trended]
          .reverse()
          .find((E) => E.date < addDays(l, -Number(rg) + 1)) ||
        trended.find((E) => vis.includes(E));
  let change =
    lastTrend && startTrend && lastTrend !== startTrend
      ? lastTrend["t" + C] - startTrend["t" + C]
      : null;
  let fmtStat = (n) =>
    p && C === "a" ? (+n).toFixed(1) : fmtThousands(Math.round(n));
  let rangeLabel = { 28: "4W", 84: "12W", 182: "6M", 365: "1Y", all: "All" }[
    rg
  ];
  // Weighted lifts chart volume only.
  let oneMetric = !p && !w && !rr;
  // Fit the trend line too: in a short range it can start below or above
  // every dot, since it averages sessions from before the range.
  let F = vis.flatMap((E) => [E[C], E["t" + C]]).filter((E) => E != null);
  let z = F.length ? niceTicks(Math.min(...F), Math.max(...F), U) : [0, 1];
  let H = getExerciseConfig(h, t);
  let W = p ? null : suggestFor(t, h, null, l);
  let $ = b[0];
  let d = b[b.length - 1];
  return (
    <React.Fragment>
      {oneMetric ? (
        <p className="small muted hist-metric">{L.b}</p>
      ) : (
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
      )}
      {lastPt && (
        <div className={"stats" + (change != null ? "" : " two")}>
          <div className="stat">
            <span className="disp stat-n">
              {fmtStat(lastPt[C])}
              <span className="stat-unit">{unit}</span>
            </span>
            <span className="small muted">Most Recent</span>
          </div>
          <div className="stat">
            <span className="disp stat-n">
              {lastTrend ? fmtStat(lastTrend["t" + C]) : "\u2013"}
              <span className="stat-unit">{unit}</span>
            </span>
            <span className="small muted">Trend</span>
          </div>
          {change != null && (
            <div className="stat">
              <span className="disp stat-n">
                {change > 0 ? "+" : change < 0 ? "\u2212" : ""}
                {fmtStat(Math.abs(change))}
                <span className="stat-unit">{unit}</span>
              </span>
              <span className="small muted">{"Change, " + rangeLabel}</span>
            </div>
          )}
        </div>
      )}
      <div className="seg hist-range" role="group" aria-label="Time range">
        {[
          ["28", "4W"],
          ["84", "12W"],
          ["182", "6M"],
          ["365", "1Y"],
          ["all", "All"],
        ].map(([j, X]) => (
          <button
            key={j}
            className={"segb" + (rg === j ? " on" : "")}
            aria-pressed={rg === j}
            onClick={() => setRg(j)}
          >
            {X}
          </button>
        ))}
      </div>
      {vis.length === 0 && (
        <p className="small muted hist-empty">No sessions in this range.</p>
      )}
      <div
        style={{
          width: "100%",
          height: 210,
        }}
      >
        <ResponsiveContainer>
          <LineChart
            data={vis}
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
        {`The line averages your last ${TREND_N} sessions`}
        {hasDeload ? ", leaving out deloads (hollow dots)." : "."}
        {b.some((E) => E.up != null) && " Dashed lines mark weight increases."}
      </p>
      {!p && !compact && !hideNote && (
        <div className="hist-note">
          <ExerciseNote name={h} S={t} update={update} />
        </div>
      )}
      <h3 className="disp tbl-h">
        {compact ? "Most Recent Session" : `All Sessions (${S.length})`}
      </h3>
      <div className="tablewrap">
        <table className="hist">
          <thead>
            <tr>
              <th>Date</th>
              <th>{p ? "Distance" : "Sets"}</th>
              <th className="num">
                {p ? "Time" : w ? "Avg sec" : rr ? "Avg reps" : "Avg lb"}
              </th>
              <th className="num">
                {p ? "Pace" : w || rr ? "Total" : "Volume"}
              </th>
            </tr>
          </thead>
          <tbody>
            {[...S]
              .reverse()
              .slice(0, compact ? 1 : v ? void 0 : 5)
              .map((E, I) => {
                let Z = S.length - 1 - I;
                let ae = Z > 0 ? S[Z - 1] : null;
                let Q = realSets(E.sets);
                let de = parseDate(E.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  ...(E.date.slice(0, 4) === l.slice(0, 4)
                    ? {}
                    : { year: "numeric" }),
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
                      <td className="num">{me > 0 ? fmtPace(me) : "-"}</td>
                      <td className="num">
                        {me > 0 && te.w > 0 ? fmtPace(me / te.w) + " /mi" : "-"}
                      </td>
                    </tr>
                  );
                }
                let be = w
                  ? fmtTimedSets(Q)
                  : rr
                    ? Q.map((te) => te.r).join(", ") + " reps"
                    : fmtSets(Q);
                // Same rule as progression: every set at the working weight
                // (the most common one) must reach the goal.
                let top = mostCommonWeight(Q);
                let atTop = w || rr ? Q : Q.filter((te) => +te.w === top);
                let j =
                  Q.length >= H.sets &&
                  atTop.length >= H.sets &&
                  atTop.every((te) => te.r >= H.goal);
                let X =
                  ae &&
                  (w || rr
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
                      {j && <span className="tag tag-good">Goal hit</span>}
                      {X && (
                        <span className="tag tag-heavy">
                          {w ? "Longer" : rr ? "More Reps" : "Heavier"}
                        </span>
                      )}
                    </td>
                    <td className="num">
                      {fmtNum(w || rr ? +avgReps(E).toFixed(1) : avgWeight(E))}
                    </td>
                    <td className="num">
                      {w
                        ? fmtDuration(
                            realSets(E.sets).reduce((te, me) => te + me.r, 0),
                          )
                        : rr
                          ? realSets(E.sets).reduce((te, me) => te + me.r, 0)
                          : fmtThousands(ee)}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      <div className="hist-foot">
        {compact && (
          <a className="btn ghost sm" href={hrefFor.exercise(h)}>
            Open Exercise Page
          </a>
        )}
        {!compact && S.length > 5 && (
          <button className="btn ghost sm" onClick={() => N(!v)}>
            {v ? "Show Fewer" : "Show All Sessions"}
          </button>
        )}
        {$ && (
          <p className="small muted">
            {S.length}
            {" sessions. "}
            {p
              ? "Distance"
              : w
                ? "Average hold"
                : rr
                  ? "Average reps"
                  : "Average weight"}
            {" went from "}
            {fmtNum($.a)}
            {" to "}
            {fmtNum(d.a)}
            {"."}
          </p>
        )}
        {W && !compact && (
          <div className="why">
            <KindChip kind={W.kind} timed={w} repsOnly={rr} />
            <p className="small">
              <span className="strong">
                {w
                  ? `Next time: ${fmtDuration(W.target)} on every set.`
                  : rr
                    ? `Next time: ${W.target} reps on every set.`
                    : `Next time: ${W.weight == null ? "pick a weight" : fmtNum(W.weight) + " lb"}, goal ${H.goal} on every set.`}
              </span>
              {W.why ? " " + W.why : ""}
            </p>
          </div>
        )}
        {p && !compact && <p className="small">{suggestRun(t, l).why}</p>}
      </div>
    </React.Fragment>
  );
}
