import React from "react";

// Pixel icon for what today's weight is doing, shown above the unit on the
// Train card. Each entry is [colour, path] on a 5×5 grid.
const UP = ["#2B7A36", "M2 0h1v1h1v1h1v1H3v2H2V3H0V2h1V1h1z"];
const DOWN = ["#5E6880", "M2 0h1v2h2v1H4v1H3v1H2V4H1V3H0V2h2z"];
const BARS = ["#4A78C8", "M0 3h1v2H0zM2 2h1v3H2zM4 0h1v5H4z"];
const ICONS = {
  up: UP,
  upweight: UP,
  hold: BARS,
  maxdb: BARS,
  down: DOWN,
  ease: DOWN,
  deload: DOWN,
  stall: ["#9A6A00", "M0 1h5v1H0zM0 3h5v1H0z"],
  new: ["#4A78C8", "M2 0h1v2h2v1H3v2H2V3H0V2h2z"],
  frozen: ["#5E6880", "M1 0h3v2h1v3H0V2h1zM2 1v1h1V1z"],
};

export function WeightStatus({ kind, label, onClick }) {
  let [color, d] = ICONS[kind] || BARS;
  return (
    <button
      type="button"
      className="wstat"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 5 5"
        shapeRendering="crispEdges"
        fill={color}
        aria-hidden="true"
      >
        <path d={d} fillRule="evenodd" />
      </svg>
    </button>
  );
}
