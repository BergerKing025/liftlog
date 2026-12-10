import React from "react";
import { MEDAL_TIERS } from "../constants.js";
import { fmtNum } from "../lib/format.js";
import { Activity, BarChart, Dumbbell, Layers, Timer } from "../ui/icons.jsx";

const short = (n) =>
  n >= 10000
    ? fmtNum(Math.round(n / 100) / 10) + "k"
    : n >= 1000
      ? Number(Math.round(n)).toLocaleString("en-US")
      : fmtNum(Math.round(n * 10) / 10);

const NAMES = {
  sets: (run) => (run ? "Runs" : "Sets"),
  vol: (run, timed) => (run ? "Miles" : timed ? "Time" : "Volume"),
  max: (run, timed) => (timed ? "Hold" : "Max"),
};

function iconFor(cat, run, timed) {
  if (cat === "sets") return run ? Activity : Layers;
  if (cat === "vol") return BarChart;
  return timed ? Timer : Dumbbell;
}

// The three medals for one exercise side by side, each with its
// progress toward the next tier as a number.
export function MedalBadges({ medals, run }) {
  return (
    <div className="mbadges">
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
              <Icon size={18} />
            </span>
            <span className="mb-text">
              <span className="mb-label">{label}</span>
              <span
                className="mb-num"
                aria-label={
                  b.next == null
                    ? `${label}: ${short(b.total)}, top tier reached`
                    : `${label}: ${short(b.total)} of ${short(b.next)} for ${MEDAL_TIERS[b.level]}`
                }
              >
                {b.next == null ? (
                  short(b.total)
                ) : (
                  <React.Fragment>
                    {short(b.total)}
                    <span className="muted">/{short(b.next)}</span>
                  </React.Fragment>
                )}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
