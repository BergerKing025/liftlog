import React from "react";

// Pixel pictures for the Trainer tiles, drawn from character grids.
const PAL = {
  K: "#2A3348",
  W: "#FFFFFF",
  G: "#D6DCE6",
  D: "#8FA0B8",
  R: "#E8584A",
  r: "#A8322A",
  Y: "#F4C20D",
  y: "#C08A10",
  O: "#FFE890",
  B: "#4A78C8",
  b: "#2F5596",
  L: "#A8C8F0",
  N: "#3A4560",
};
const PICS = {
  steps: [
    "................",
    "................",
    "................",
    "..KKKK..........",
    ".KWWWWK.........",
    ".KWGWWKKK.......",
    ".KWWWWKGKKK.....",
    ".KWWWWWKGKGKK...",
    ".KWWWWWWKGKGWKK.",
    ".KWWWWWWWWWWWWWK",
    ".KRRWWWWWWWWWWWK",
    ".KRRWWWWWWWWWWWK",
    ".KKKKKKKKKKKKKKK",
    ".KDDDDDDDDDDDDDK",
    "..KKKKKKKKKKKKK.",
    "................",
  ],
  weight: [
    "................",
    "................",
    "..KKKKKKKKKKKK..",
    ".KWWWWWWWWWWWWK.",
    ".KWWKKKKKKKKWWK.",
    ".KWKLLLLRLLLKWK.",
    ".KWKLLLLRLLLKWK.",
    ".KWWKKKKKKKKWWK.",
    ".KWWWWWWWWWWWWK.",
    ".KWGGGWWWWGGGWK.",
    ".KWGGGWWWWGGGWK.",
    ".KWWWWWWWWWWWWK.",
    ".KDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKK..",
    "................",
    "................",
  ],
  calendar: [
    "................",
    "..KK.KK..KK.KK..",
    ".KKGKKKKKKGKKKK.",
    ".KRRRRRRRRRRRRK.",
    ".KRrRRRRRRRRrRK.",
    ".KKKKKKKKKKKKKK.",
    ".KWWWWWWWWWWWWK.",
    ".KWNNWNNWNNWGGK.",
    ".KWNNWNNWNNWGGK.",
    ".KWWWWWWWWWWWWK.",
    ".KWNNWGGWRRWGGK.",
    ".KWNNWGGWRRWGGK.",
    ".KWWWWWWWWWWWWK.",
    ".KKKKKKKKKKKKKK.",
    "................",
    "................",
  ],
  challenges: [
    "................",
    "...KKKKKKKKKK...",
    "..KYYYOYYYYYYK..",
    "KKKYYOYYYYYYyKKK",
    "KYKYYOYYYYYYyKYK",
    "KYKYYOYYYYYYyKYK",
    ".KKYYYYYYYYYyKK.",
    "...KYYYYYYYyK...",
    "....KYYYYYyK....",
    ".....KKYyKK.....",
    "......KYyK......",
    "......KYyK......",
    "....KKKKKKKK....",
    "....KNNNNNNK....",
    "...KKKKKKKKKK...",
    "................",
  ],
};

// The Gymdex device, as rectangles.
const DEX_RECTS = [
  [2, 1, 12, 14, "#2A3348"],
  [3, 2, 10, 12, "#E8584A"],
  [4, 3, 3, 3, "#FFFFFF"],
  [5, 4, 1, 1, "#4A78C8"],
  [9, 3, 1, 1, "#F4C20D"],
  [11, 3, 1, 1, "#3FA34D"],
  [3, 7, 10, 1, "#A8322A"],
  [4, 8, 8, 4, "#2A3348"],
  [5, 9, 6, 2, "#A8C8F0"],
  [4, 13, 2, 1, "#A8322A"],
  [10, 13, 2, 1, "#A8322A"],
];

export function TrainerPic({ name, size = 72 }) {
  if (name === "gymdex")
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {DEX_RECTS.map(([x, y, w, h, f], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill={f} />
        ))}
      </svg>
    );
  const g = PICS[name];
  const rects = [];
  g.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (PAL[c])
        rects.push(
          <rect
            key={x + "-" + y}
            x={x}
            y={y}
            width="1"
            height="1"
            fill={PAL[c]}
          />,
        );
    }),
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}
