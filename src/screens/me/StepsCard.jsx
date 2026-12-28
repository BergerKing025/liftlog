import React, { useState } from "react";
import { Modal } from "../../components/Modal.jsx";
import { addDays, formatShortDate, today } from "../../lib/format.js";
import { stepGoalOf, useAllSteps } from "../../logic/health.js";

const PERIODS = [
  ["1w", "1W", 7],
  ["4w", "4W", 28],
  ["12w", "12W", 84],
  ["all", "All", 0],
];
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dow = (d) => DOW[new Date(d + "T12:00:00").getDay()];

// Daily steps from Apple Health on the Me tab.
export function StepsCard({ S: t }) {
  let steps = useAllSteps(t.uid);
  let [period, setPeriod] = useState("1w");
  let [listOpen, setListOpen] = useState(false);
  // A tapped bar replaces the first tile with that bar's number.
  let [sel, setSel] = useState(null);
  let desk = t.settings.layout === "desktop";
  let dates = Object.keys(steps).sort();
  if (!dates.length) return null;
  let n = today();
  let goal = stepGoalOf(t);
  let latest = dates[dates.length - 1];
  let latestLabel =
    latest === n
      ? steps[n] >= goal
        ? "Today, goal hit"
        : "Today so far"
      : latest === addDays(n, -1)
        ? "Yesterday"
        : formatShortDate(latest);
  let p = PERIODS.find((x) => x[0] === period);
  let span =
    p[2] || Math.max(7, (Date.parse(n) - Date.parse(dates[0])) / 864e5 + 1);
  let days = [];
  for (let i = span - 1; i >= 0; i--) days.push(addDays(n, -i));
  // Daily average over the finished days in the chosen range.
  let done = days.filter((d) => d < n && steps[d] != null);
  let avg = done.length
    ? done.reduce((a, d) => a + steps[d], 0) / done.length
    : null;
  let avgLabel = period === "all" ? "All-Time Average" : `${p[1]} Average`;
  let weekly = span > 28;
  let bars;
  if (weekly) {
    bars = [];
    for (let i = 0; i < days.length; i += 7) {
      let wk = days.slice(i, i + 7);
      let have = wk.filter((d) => steps[d] != null && d < n);
      bars.push({
        key: wk[0],
        v: have.length
          ? have.reduce((a, d) => a + steps[d], 0) / have.length
          : null,
        label: formatShortDate(wk[0]),
        partial: wk.includes(n),
      });
    }
  } else {
    bars = days.map((d) => ({
      key: d,
      v: steps[d] != null ? steps[d] : null,
      label:
        period === "1w" ? (d === n ? "Today" : dow(d)) : formatShortDate(d),
      partial: d === n,
    }));
  }
  let max = Math.max(goal * 1.25, ...bars.map((b) => b.v || 0));
  // Finished days count; today joins once it has already reached the goal.
  let counted = days.filter(
    (d) => steps[d] != null && (d < n || steps[d] >= goal),
  );
  let hit = counted.filter((d) => steps[d] >= goal).length;
  let pick = sel && bars.find((b) => b.key === sel && b.v != null);
  let tileV = pick ? pick.v : steps[latest];
  let tileLabel = !pick
    ? latestLabel
    : weekly
      ? `Week of ${formatShortDate(pick.key)}, daily average`
      : pick.key === n
        ? "Today so far"
        : pick.key === addDays(n, -1)
          ? "Yesterday"
          : `${dow(pick.key)}, ${formatShortDate(pick.key)}`;
  let tileHit = pick
    ? !weekly && pick.v >= goal
    : latest === n && steps[n] >= goal;
  let labelEvery = weekly
    ? Math.ceil(bars.length / 4)
    : period === "1w"
      ? 1
      : 7;
  return (
    <section className="card">
      <div className="card-head">
        <h2 className="disp">Steps</h2>
        <span className="wbadge">{"Goal " + fmt(goal)}</span>
      </div>
      <div className="stats two">
        <div
          className={"stat" + (tileHit ? " stp-hit" : "")}
          aria-live="polite"
        >
          <span className="disp stat-n">{fmt(tileV)}</span>
          <span className="small muted">{tileLabel}</span>
        </div>
        <div className="stat">
          <span className="disp stat-n">{avg == null ? "–" : fmt(avg)}</span>
          <span className="small muted">{avgLabel}</span>
        </div>
      </div>
      <div className="seg" role="group" aria-label="Time period">
        {PERIODS.map(([k, label]) => (
          <button
            key={k}
            className={"segb" + (period === k ? " on" : "")}
            aria-pressed={period === k}
            onClick={() => {
              setPeriod(k);
              setSel(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className={
          "stp-chart" +
          (bars.length > 14 ? " dense" : "") +
          (pick ? " picking" : "")
        }
        role="img"
        aria-label={`Steps chart. Goal hit on ${hit} of ${counted.length} days.`}
      >
        <div className="stp-bars">
          <div
            className="stp-goal"
            style={{ bottom: `${(goal / max) * 100}%` }}
          />
          {bars.map((b) => (
            <button
              type="button"
              className={"stp-col" + (pick && pick.key === b.key ? " sel" : "")}
              key={b.key}
              disabled={b.v == null}
              aria-pressed={!!pick && pick.key === b.key}
              aria-label={`${b.label}: ${b.v == null ? "no data" : fmt(b.v)}`}
              onClick={() => setSel(sel === b.key ? null : b.key)}
            >
              <div className="stp-slot">
                {b.v != null && (b.v > 0 || !b.partial) && (
                  <div
                    className={
                      "stp-bar" +
                      (b.partial ? " partial" : "") +
                      (b.v >= goal ? " hit" : "")
                    }
                    style={{ height: `${(b.v / max) * 100}%` }}
                    title={`${b.label}: ${fmt(b.v)}`}
                  />
                )}
              </div>
            </button>
          ))}
        </div>
        <div className="stp-x">
          {bars.map((b, i) => (
            <span key={b.key}>
              {(bars.length - 1 - i) % labelEvery === 0 ? b.label : ""}
            </span>
          ))}
        </div>
      </div>
      {counted.length > 0 && (
        <p className="small muted stp-foot">
          {`Goal hit on ${hit} of the last ${counted.length} ${counted.length === 1 ? "day" : "days"}.`}
        </p>
      )}
      <div className="row wbtns">
        <button
          className={"btn ghost full" + (listOpen && !desk ? " on" : "")}
          aria-expanded={listOpen}
          onClick={() => setListOpen(!listOpen)}
        >
          {listOpen && !desk ? "Hide Data" : "See Data"}
        </button>
      </div>
      {listOpen && !desk && (
        <React.Fragment>
          <h3 className="disp tbl-h">{`Days (${dates.length})`}</h3>
          {[...dates].reverse().map((d) => (
            <div className="logrow" key={d}>
              <div className="grow">
                <p className="small strong">{`${fmt(steps[d])} steps`}</p>
                <p className="small muted">
                  {d === n
                    ? "Today so far"
                    : `${dow(d)}, ${formatShortDate(d)}`}
                </p>
              </div>
              {steps[d] >= goal && d !== n && (
                <span className="tag tag-good">Goal</span>
              )}
            </div>
          ))}
        </React.Fragment>
      )}
      {listOpen && desk && (
        <Modal
          title={`Steps (${dates.length} days)`}
          onClose={() => setListOpen(false)}
        >
          <table className="wtbl">
            <thead>
              <tr>
                <th>Date</th>
                <th className="num">Steps</th>
                <th className="num">vs Goal</th>
              </tr>
            </thead>
            <tbody>
              {[...dates].reverse().map((d) => {
                let diff = steps[d] - goal;
                return (
                  <tr key={d}>
                    <td>
                      {`${dow(d)}, ${formatShortDate(d)}`}
                      {d === n && <span className="muted"> (so far)</span>}
                    </td>
                    <td className="num strong">{fmt(steps[d])}</td>
                    <td className={"num " + (diff >= 0 ? "stp-up" : "muted")}>
                      {(diff >= 0 ? "+" : "\u2212") + fmt(Math.abs(diff))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Modal>
      )}
    </section>
  );
}
