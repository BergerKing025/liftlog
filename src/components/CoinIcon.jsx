import React from "react";

// A small pixel-art gold coin (9×9 grid), drawn crisp at any size.
const ROWS = [
  "..OOOOO..",
  ".OYYYYYO.",
  "OYWYYYYDO",
  "OYWYYYYDO",
  "OYYYYYYDO",
  "OYYYYYYDO",
  "OYYYYYDDO",
  ".ODDDDDO.",
  "..OOOOO..",
];
const FILL = { O: "#7a4a12", Y: "#f6c542", W: "#fff3b8", D: "#d99a1e" };

export function CoinIcon({ size = 14, className = "" }) {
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
      className={"coin-ico " + className}
      width={size}
      height={size}
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}
