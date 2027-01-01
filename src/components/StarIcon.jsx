import React from "react";

// A small pixel-art gold star (11×11 grid) for achievements, drawn crisp.
const ROWS = [
  ".....O.....",
  "....OWO....",
  "....OWO....",
  "OOOOOWYOOOO",
  "OWWWWYYYYDO",
  ".OYYYYYYDO.",
  "..OYYYYYO..",
  "..OYYYYDO..",
  ".OYYDODDDO.",
  ".OYDO.ODDO.",
  ".OOO...OOO.",
];
const FILL = { O: "#7a4a12", Y: "#f6c542", W: "#fff3b8", D: "#d99a1e" };

export function StarIcon({ size = 16, className = "" }) {
  let rects = [];
  ROWS.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (FILL[c])
        rects.push(
          <rect
            key={x + "," + y}
            x={x}
            y={y}
            width="1"
            height="1"
            fill={FILL[c]}
          />,
        );
    }),
  );
  return (
    <svg
      className={"star-ico " + className}
      width={size}
      height={size}
      viewBox="0 0 11 11"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}
