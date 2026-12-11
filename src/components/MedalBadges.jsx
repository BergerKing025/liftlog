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
export function MedalBadges({ medals, run, detail }) {
  return (
    <div
      className="mbadges"
      style={{ gridTemplateColumns: `repeat(${medals.length}, 1fr)` }}
    >
      {medals.map((b) => {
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
          </div>
        );
      })}
    </div>
  );
}
