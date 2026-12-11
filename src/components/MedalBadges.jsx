import React from "react";
import { MEDAL_TIERS } from "../constants.js";
import { fmtDuration, fmtNum } from "../lib/format.js";
import { Activity, BarChart, Dumbbell, Layers, Timer } from "../ui/icons.jsx";

const short = (n) =>
  n >= 10000
    ? fmtNum(Math.round(n / 100) / 10) + "k"
    : n >= 1000
      ? Number(Math.round(n)).toLocaleString("en-US")
      : fmtNum(Math.round(n * 10) / 10);

export const NAMES = {
  sets: (run) => (run ? "Runs" : "Sets"),
  vol: (run, timed) => (run ? "Miles" : timed ? "Time" : "Volume"),
  max: (run, timed) => (timed ? "Hold" : "Max"),
};

export function iconFor(cat, run, timed) {
  if (cat === "sets") return run ? Activity : Layers;
  if (cat === "vol") return BarChart;
  return timed ? Timer : Dumbbell;
}

// The three medals for one exercise side by side, each with its
// progress toward the next tier as a number.
// `slots` (desktop table) keeps one cell per category, blank when filtered out.
export function MedalBadges({ medals, run, detail, inline, slots }) {
  let cells = slots
    ? slots.map(
        (c) => medals.find((m) => m.cat === c) || { key: c, blank: true },
      )
    : medals;
  return (
    <div
      className={"mbadges" + (inline ? " inline" : "")}
      style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0,1fr))` }}
    >
      {cells.map((b) => {
        if (b.blank) return <div className="mbadge blank" key={b.key} />;
        let Icon = iconFor(b.cat, run, b.timed);
        let label = NAMES[b.cat](run, b.timed);
        return (
          <div className="mbadge" key={b.key}>
            <span
              className={"mb-disc" + (b.tier ? " m-" + b.tier : " none")}
              aria-label={b.tier || "No medal"}
              role="img"
            >
              <Icon size={20} />
            </span>
            <span className="mb-txt">
              <span
                className="mb-num"
                aria-label={
                  b.next == null
                    ? `${label}: ${short(b.total)}, top tier reached`
                    : `${label}: ${short(b.total)}, ${short(b.next)} for ${MEDAL_TIERS[b.level]}`
                }
              >
                {b.timed && b.cat !== "sets"
                  ? fmtDuration(b.total)
                  : short(b.total)}
              </span>
              <span className="mb-label">{label}</span>
              {detail && (
                <React.Fragment>
                  <span
                    className="mb-bar"
                    role="progressbar"
                    aria-label={label + " progress"}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(Math.min(1, b.progress) * 100)}
                  >
                    <i
                      className={
                        b.next == null
                          ? "m-" + b.tier
                          : "m-" + MEDAL_TIERS[b.level]
                      }
                      style={{ width: Math.min(100, b.progress * 100) + "%" }}
                    />
                  </span>
                  <span className="mb-next">
                    {b.next == null
                      ? "Top tier"
                      : `${b.timed && b.cat !== "sets" ? fmtDuration(b.next) : short(b.next)} for ${MEDAL_TIERS[b.level]}`}
                  </span>
                </React.Fragment>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Desktop: one short row per medal: disc, number, bar, next target.
export function MedalRows({ medals, run }) {
  return (
    <div className="mrows">
      {medals.map((b) => {
        let Icon = iconFor(b.cat, run, b.timed);
        let label = NAMES[b.cat](run, b.timed);
        let fmt = (x) =>
          b.timed && b.cat !== "sets" ? fmtDuration(x) : short(x);
        return (
          <div className="mrow" key={b.key}>
            <span
              className={"mb-disc" + (b.tier ? " m-" + b.tier : " none")}
              role="img"
              aria-label={`${label}: ${b.tier || "no medal"}`}
              title={label}
            >
              <Icon size={15} aria-hidden="true" />
            </span>
            <b className="mrow-n">{fmt(b.total)}</b>
            <span
              className="mb-bar"
              role="progressbar"
              aria-label={label + " progress"}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Math.min(1, b.progress) * 100)}
            >
              <i
                className={
                  "m-" + (b.next == null ? b.tier : MEDAL_TIERS[b.level])
                }
                style={{ width: Math.min(100, b.progress * 100) + "%" }}
              />
            </span>
            <span className="mrow-x">
              {b.next == null
                ? "Top tier"
                : `${fmt(b.next)} for ${MEDAL_TIERS[b.level]}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}
