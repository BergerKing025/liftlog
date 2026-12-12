import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { DEFAULT_WEEKLY_SET_GOALS, MUSCLES } from "../../constants.js";
import { BODY_PATHS } from "../../data/bodyPaths.js";
import { addDays, fmtNum, formatShortDate } from "../../lib/format.js";
import { hrefFor } from "../../lib/router.js";
import { muscleSetSources } from "../../logic/schedule.js";
import {
  FATIGUE_LABELS,
  fatigueLevel,
  muscleAdvice,
} from "../../logic/fatigue.js";

function BodyFigure({ view, info, sel, onSel }) {
  let l = {
    transform: "translate(240 0) scale(-1 1)",
  };
  let o = (h, c, p) => (
    <g key={p}>
      <path d={h} {...c} />
      <path d={h} {...c} {...l} />
    </g>
  );
  let u = {
    fill: "var(--mm-body)",
  };
  let i = [BODY_PATHS.body.neckL, BODY_PATHS.body.torsoL, ...BODY_PATHS.body.L];
  let r = {
    stroke: "var(--card)",
    strokeWidth: 2.4,
    strokeLinejoin: "round",
  };
  let f = Object.entries(BODY_PATHS.muscles[view]).sort(
    ([h], [c]) => (h === sel) - (c === sel),
  );
  return (
    <svg
      viewBox="0 0 240 520"
      className="mm-fig"
      role="group"
      aria-label={view === "front" ? "Front of the body" : "Back of the body"}
    >
      <path d={BODY_PATHS.body.head} {...u} />
      {o(BODY_PATHS.body.ear, u, "ear")}
      {i.map((h, c) => o(h, u, "b" + c))}
      {BODY_PATHS.statics[view].map((h, c) =>
        o(
          h,
          {
            fill: "var(--mm-static)",
            ...r,
            strokeWidth: 2.2,
          },
          "t" + c,
        ),
      )}
      {f.map(([h, c]) => {
        let p = sel === h;
        let C = {
          fill:
            info[h].level > 0
              ? `var(--mm-l${info[h].level})`
              : "var(--mm-fresh)",
          ...r,
          ...(p
            ? {
                stroke: "var(--ink)",
                strokeWidth: 2.6,
              }
            : {}),
        };
        let k = () => onSel(p ? null : h);
        return (
          <g
            key={h}
            className="mm-m"
            role="button"
            tabIndex={0}
            aria-pressed={p}
            aria-label={`${h}: ${info[h].label}, ${fmtNum(info[h].sets)} sets`}
            onClick={k}
            onKeyDown={(v) => {
              if (v.key === "Enter" || v.key === " ") {
                v.preventDefault();
                k();
              }
            }}
          >
            {c.parts.map((v, N) => o(v, C, "c" + N))}
            {c.ln.map((v, N) =>
              o(
                v,
                {
                  fill: "none",
                  stroke: "var(--card)",
                  strokeOpacity: 0.55,
                  strokeWidth: 1.1,
                  strokeLinecap: "round",
                  pointerEvents: "none",
                },
                "n" + N,
              ),
            )}
          </g>
        );
      })}
    </svg>
  );
}

// `sel`/`onSel` let the parent own the selection; `slot` (a DOM node) moves
// the selected muscle's details there instead of under the figures.
export function MuscleMap({ wk, goals, fat, last, S, n, sel, onSel, slot }) {
  let [own, setOwn] = useState(null);
  let l = onSel ? sel : own;
  let o = onSel || setOwn;
  let u = useMemo(() => {
    let p = {};
    MUSCLES.forEach((C) => {
      let k = goals[C] || DEFAULT_WEEKLY_SET_GOALS[C] || [0, 0];
      let v = wk[C] || 0;
      let N = fat[C] || {
        score: 0,
        ready: 0,
      };
      p[C] = {
        sets: v,
        score: N.score,
        ready: N.ready,
        band: k,
        ...fatigueLevel(N.score, k),
      };
    });
    return p;
  }, [wk, goals, fat]);
  let i = muscleAdvice(u);
  let r = (p) =>
    u[p].level > 0 ? `var(--mm-l${u[p].level})` : "var(--mm-fresh)";
  let f = (p) =>
    last[p] == null
      ? "Not trained yet."
      : last[p] === 0
        ? "Last trained today."
        : last[p] === 1
          ? "Last trained yesterday."
          : `Last trained ${last[p]} days ago.`;
  let h = MUSCLES.every((p) => u[p].level === 0);
  let c = (p) =>
    last[p] == null
      ? ""
      : u[p].ready === 0
        ? " Recovered."
        : ` About ${u[p].ready} more day${u[p].ready === 1 ? "" : "s"} to recover.`;
  return (
    <React.Fragment>
      <div className="mm-figs">
        <figure className="mm-figure">
          <BodyFigure view="front" info={u} sel={l} onSel={o} />
          <figcaption className="small muted">Front</figcaption>
        </figure>
        <figure className="mm-figure">
          <BodyFigure view="back" info={u} sel={l} onSel={o} />
          <figcaption className="small muted">Back</figcaption>
        </figure>
      </div>
      <div className="mm-legend" aria-hidden="true">
        {FATIGUE_LABELS.map((p, C) => (
          <span key={p}>
            <i
              style={{
                background: C === 0 ? "var(--mm-fresh)" : `var(--mm-l${C})`,
              }}
            />
            {p}
          </span>
        ))}
      </div>
      {l &&
        slot &&
        createPortal(
          <div className="mm-detail">
            {" "}
            <React.Fragment>
              <p>
                <span className="strong">{l}</span>
                <span
                  className="mm-lvl"
                  style={{
                    background: r(l),
                    color: u[l].level >= 4 ? "#fff" : "#18231E",
                  }}
                >
                  {u[l].label}
                </span>
              </p>
              <p className="small">
                {fmtNum(u[l].sets)}
                {" sets in the last 7 days. Your weekly goal is "}
                {u[l].band[0]}
                {" to "}
                {u[l].band[1]}
                {". "}
                {f(l)}
                {c(l)}
              </p>
              {S && <MuscleSources S={S} muscle={l} n={n} />}
            </React.Fragment>
          </div>,
          slot,
        )}
      <div className="mm-info" aria-live="polite">
        {l && !slot ? (
          <React.Fragment>
            <p>
              <span className="strong">{l}</span>
              <span
                className="mm-lvl"
                style={{
                  background: r(l),
                  color: u[l].level >= 4 ? "#fff" : "#18231E",
                }}
              >
                {u[l].label}
              </span>
            </p>
            <p className="small">
              {fmtNum(u[l].sets)}
              {" sets in the last 7 days. Your weekly goal is "}
              {u[l].band[0]}
              {" to "}
              {u[l].band[1]}
              {". "}
              {f(l)}
              {c(l)}
            </p>
            {S && <MuscleSources S={S} muscle={l} n={n} />}
          </React.Fragment>
        ) : (
          <React.Fragment>
            {i.tired.length > 0 && (
              <p className="small">
                <span className="strong">Most fatigued:</span>{" "}
                {i.tired.map((p) => `${p} (${u[p].label})`).join(", ")}
              </p>
            )}
            {i.rested.length > 0 && (
              <p className="small">
                <span className="strong">Rested and under goal:</span>{" "}
                {i.rested.join(", ")}
              </p>
            )}
            {h && (
              <p className="small muted">
                Everything is rested. Log a workout and the muscles you train
                will light up here.
              </p>
            )}
          </React.Fragment>
        )}
      </div>
    </React.Fragment>
  );
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// The workouts from the last 7 days that count toward the selected muscle.
function MuscleSources({ S: t, muscle, n }) {
  let rows = muscleSetSources(t, muscle, n);
  if (!rows.length) return null;
  let day = (d) =>
    d === n
      ? "Today"
      : d === addDays(n, -1)
        ? "Yesterday"
        : `${DOW[new Date(d + "T12:00:00").getDay()]}, ${formatShortDate(d)}`;
  return (
    <table className="wtbl mm-src">
      <thead>
        <tr>
          <th>Day</th>
          <th className="mm-rt">Routine</th>
          <th>Exercise</th>
          <th className="num">Sets</th>
          <th className="num">Counts</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="muted">
              {day(r.date)}
              {r.routine && <span className="mm-rt2">{r.routine}</span>}
            </td>
            <td className="muted mm-rt">{r.routine || "\u2013"}</td>
            <td>
              <a className="exlink" href={hrefFor.exercise(r.ex)}>
                {r.ex}
              </a>
            </td>
            <td className="num">{r.sets}</td>
            <td
              className="num strong"
              title={
                r.primary
                  ? "Main muscle: every set counts"
                  : "Helper muscle: sets count half"
              }
            >
              {fmtNum(r.credit)}
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={3} className="muted small">
            Sets count in full where this is the main muscle and half where it
            helps.
          </td>
          <td className="mm-rt" />
          <td className="num strong">
            {fmtNum(rows.reduce((a, r) => a + r.credit, 0))}
          </td>
        </tr>
      </tfoot>
    </table>
  );
}
