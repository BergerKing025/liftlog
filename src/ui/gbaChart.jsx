import React from "react";

// GBA look for the recharts line charts: square dots, a thick straight trend
// line, dashed grid and pixel-font ticks.
export const GBA_TICK = {
  fontSize: 9,
  fill: "#5E6880",
  fontFamily: "Silkscreen, monospace",
};
export const GBA_GRID = {
  stroke: "#C8D2DE",
  strokeDasharray: "4 4",
  strokeWidth: 2,
};
export const GBA_TREND = {
  type: "linear",
  stroke: "#2A3348",
  strokeWidth: 4,
  strokeLinejoin: "miter",
};

export function SquareDot({ cx, cy, color }) {
  if (cx == null || cy == null || isNaN(cx) || isNaN(cy)) return null;
  return (
    <rect x={cx - 4} y={cy - 4} width={8} height={8} fill={color || "#8FA0B8"} />
  );
}
