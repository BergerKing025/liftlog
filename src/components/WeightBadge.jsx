import React from "react";
import { fmtNum, fmtSeconds } from "../lib/format.js";

export const WEIGHT_LOOKS = [
  {
    id: "plain",
    label: "Plain Number",
  },
  {
    id: "tape",
    label: "Tape",
  },
  {
    id: "plate",
    label: "Plate",
  },
  {
    id: "dumbbell",
    label: "Dumbbell",
  },
  {
    id: "chalk",
    label: "Chalkboard",
  },
  {
    id: "board",
    label: "Scoreboard",
  },
];

export const TAPE_COLORS = [
  ["Yellow", "#F4C20D"],
  ["Orange", "#F28C28"],
  ["Red", "#E8574A"],
  ["Blue", "#6FB1E6"],
  ["Green", "#7FCB9B"],
  ["White", "#F4F4F0"],
];

export function WeightBadge({ weight, look, color, timed, reps }) {
  let l = weight == null ? "?" : timed ? fmtSeconds(weight) : fmtNum(weight);
  let o = timed ? (weight >= 60 ? "min" : "sec") : reps ? "reps" : "lb";
  let u = l.length;
  let i =
    weight == null
      ? "Choose a weight"
      : timed
        ? "Target " + Math.round(weight) + " seconds"
        : reps
          ? "Target " + l + " reps"
          : "Target " + l + " pounds";
  if (look === "plate") {
    let h = u <= 2 ? 30 : u === 3 ? 25 : 20;
    return (
      <svg
        className="wb"
        width="76"
        height="76"
        viewBox="0 0 76 76"
        role="img"
        aria-label={i}
      >
        <circle cx="38" cy="38" r="36" fill="#2A342F" />
        <circle
          cx="38"
          cy="38"
          r="36"
          fill="none"
          stroke="#56655D"
          strokeWidth="2"
        />
        <circle
          cx="38"
          cy="38"
          r="30"
          fill="none"
          stroke="#46544C"
          strokeWidth="1.5"
        />
        <circle cx="38" cy="38" r="23" fill="#1E2722" />
        <text
          x="38"
          y={34 + h * 0.35}
          textAnchor="middle"
          className="disp"
          fontSize={h}
          fill="#FFFFFF"
        >
          {l}
        </text>
        <text
          x="38"
          y="58"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#B9C6BF"
        >
          {o}
        </text>
      </svg>
    );
  }
  if (look === "dumbbell") {
    let h = u <= 2 ? 28 : u === 3 ? 25 : 21;
    return (
      <svg
        className="wb"
        width="128"
        height="56"
        viewBox="0 0 128 56"
        role="img"
        aria-label={i}
      >
        <g fill="#2A342F">
          <rect x="2" y="9" width="12" height="38" rx="3" />
          <rect x="16" y="3" width="11" height="50" rx="3" />
          <rect x="114" y="9" width="12" height="38" rx="3" />
          <rect x="101" y="3" width="11" height="50" rx="3" />
        </g>
        <rect x="27" y="14" width="74" height="28" rx="4" fill="#56655D" />
        <text
          x="64"
          y={28 + h * 0.35}
          textAnchor="middle"
          className="disp"
          fontSize={h}
          fill="#FFFFFF"
        >
          {l}
          <tspan fontSize="11" fontWeight="700" dx="3" fill="#DCE5E0">
            {o}
          </tspan>
        </text>
      </svg>
    );
  }
  let r = <span className="wb-n disp">{l}</span>;
  let f = <span className="wb-u">{o}</span>;
  return look === "chalk" ? (
    <div className="wb-chalk" role="img" aria-label={i}>
      {r}
      {f}
    </div>
  ) : look === "board" ? (
    <div className="wb-board" role="img" aria-label={i}>
      {r}
      {f}
    </div>
  ) : look === "plain" ? (
    <div className="wb-plain" role="img" aria-label={i}>
      {r}
      {f}
    </div>
  ) : (
    <div
      className="tape"
      style={{
        background: color || "#F4C20D",
      }}
      role="img"
      aria-label={i}
    >
      {r}
      {f}
    </div>
  );
}
