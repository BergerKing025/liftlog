import React from "react";
// Small pixel-art icons for the GBA theme, drawn from character grids.
const GRIDS = {
  list: [
    "X.XXXXXX",
    "........",
    "X.XXXXXX",
    "........",
    "X.XXXXXX",
    "........",
    "X.XXXXXX",
  ],
  ghost: [
    "..XXXX..",
    ".XXXXXX.",
    "XX.XX.XX",
    "XXXXXXXX",
    "XXXXXXXX",
    "XXXXXXXX",
    "X.XX.XX.",
  ],
  shop: [
    "..XXXX..",
    ".X....X.",
    "XXXXXXXX",
    "XX.XX.XX",
    "XXXXXXXX",
    "XXXXXXXX",
    "XXXXXXXX",
  ],
  trainer: [
    "..XXXX..",
    "..XXXX..",
    "..XXXX..",
    "........",
    ".XXXXXX.",
    "XXXXXXXX",
    "XXXXXXXX",
  ],
  bell: ["X......X", "XX....XX", "XXXXXXXX", "XX....XX", "X......X"],
  back: ["...X", "..XX", ".XXX", "XXXX", ".XXX", "..XX", "...X"],
  stop: ["XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX"],
  fwd: ["X...", "XX..", "XXX.", "XXXX", "XXX.", "XX..", "X..."],
  menu: ["XXXXXXX", ".......", "XXXXXXX", ".......", "XXXXXXX"],
  plus: ["..X..", "..X..", "XXXXX", "..X..", "..X.."],
  check: ["......X", ".....XX", "X...XX.", "XX.XX..", ".XXX...", "..X...."],
  search: [".XXX..", "X...X.", "X...X.", ".XXX..", "....X.", ".....X"],
  lock: [".XXX.", "X...X", "XXXXX", "XX.XX", "XXXXX"],
  up: ["..X..", ".XXX.", "XXXXX", "..X..", "..X.."],
  down: ["..X..", "..X..", "XXXXX", ".XXX.", "..X.."],
};

export function PixelIcon({ name, px = 3, color = "currentColor", className }) {
  const g = GRIDS[name];
  if (!g) return null;
  const h = g.length;
  const w = g[0].length;
  const rects = [];
  g.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === "X")
        rects.push(<rect key={x + "-" + y} x={x} y={y} width="1" height="1" />);
    }),
  );
  return (
    <svg
      className={className}
      width={w * px}
      height={h * px}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      fill={color}
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}

// The LiftLog barbell, as pixels.
export function PixelBarbell({ width = 30, color = "#FFFFFF" }) {
  return (
    <svg
      width={width}
      height={(width * 22) / 38}
      viewBox="0 0 38 22"
      fill={color}
      aria-hidden="true"
    >
      <rect x="0" y="6" width="4" height="10" />
      <rect x="5" y="2" width="6" height="18" />
      <rect x="11" y="9" width="16" height="4" />
      <rect x="27" y="2" width="6" height="18" />
      <rect x="34" y="6" width="4" height="10" />
    </svg>
  );
}
