import React from "react";

// Minimal stroke icons (24x24 viewBox, Lucide-style paths).
const icon =
  (paths) =>
  ({ size = 16, ...props }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );

export const Check = icon(["M20 6 9 17l-5-5"]);
export const Plus = icon(["M5 12h14", "M12 5v14"]);
export const Minus = icon(["M5 12h14"]);
export const X = icon(["M18 6 6 18", "M6 6l12 12"]);
export const ArrowUp = icon(["M12 19V5", "M5 12l7-7 7 7"]);
export const ArrowDown = icon(["M12 5v14", "M19 12l-7 7-7-7"]);
export const ChevronUp = icon(["m18 15-6-6-6 6"]);
export const ChevronDown = icon(["m6 9 6 6 6-6"]);
export const Trash2 = icon([
  "M3 6h18",
  "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
  "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  "M10 11v6",
  "M14 11v6",
]);
export const Timer = icon([
  "M10 2h4",
  "M12 14l3-3",
  "M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16z",
]);
export const Dumbbell = icon([
  "M6 7v10",
  "M18 7v10",
  "M3 10v4",
  "M21 10v4",
  "M6 12h12",
]);
export const TrendingUp = icon(["m22 7-8.5 8.5-5-5L2 17", "M16 7h6v6"]);
export const Medal = icon([
  "M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12z",
  "M8.2 3 11 8.5",
  "M15.8 3 13 8.5",
  "M12 13v4",
]);
export const ClipboardList = icon([
  "M9 3h6v3H9z",
  "M7 4.5H6a2 2 0 0 0-2 2V20a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-1",
  "M9 12h6",
  "M9 16h6",
]);
export const Settings = icon([
  "M3 6h9",
  "M16 6h5",
  "M3 12h3",
  "M10 12h11",
  "M3 18h11",
  "M18 18h3",
  "M14 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  "M8 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  "M16 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
]);
export const Download = icon(["M12 3v12", "m7 10 5 5 5-5", "M5 21h14"]);
export const Upload = icon(["M12 17V5", "m7 10 5-5 5 5", "M5 21h14"]);
export const RotateCcw = icon(["M3 12a9 9 0 1 0 3-6.7L3 8", "M3 3v5h5"]);
export const Activity = icon(["M22 12h-4l-3 9L9 3l-3 9H2"]);
export const Pause = icon(["M8 5v14", "M16 5v14"]);
export const Lock = icon(["M5 11h14v10H5z", "M8 11V7a4 4 0 0 1 8 0v4"]);
export const ChevronLeft = icon(["m15 18-6-6 6-6"]);
export const ChevronRight = icon(["m9 18 6-6-6-6"]);
export const Pencil = icon([
  "M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z",
  "m15 5 4 4",
]);
export const Trophy = icon([
  "M6 9H4.5a2.5 2.5 0 0 1 0-5H6",
  "M18 9h1.5a2.5 2.5 0 0 0 0-5H18",
  "M4 22h16",
  "M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22",
  "M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22",
  "M18 2H6v7a6 6 0 0 0 12 0V2Z",
]);
export const Scale = icon([
  "M12 3v18",
  "M6 21h12",
  "M4 7h16",
  "m4 7-2.5 6.5a3 3 0 0 0 5 0Z",
  "m20 7 2.5 6.5a3 3 0 0 1-5 0Z",
]);
export const Play = icon(["M6 4l14 8-14 8z"]);
export const Square = icon(["M5 5h14v14H5z"]);
export const Sparkles = icon([
  "M11 3l1.8 4.7L17.5 9.5l-4.7 1.8L11 16l-1.8-4.7L4.5 9.5l4.7-1.8z",
  "M19 14v5",
  "M16.5 16.5h5",
]);
export const Ghost = icon([
  "M9 10h.01",
  "M15 10h.01",
  "M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z",
]);
export const Menu = icon(["M4 6h16", "M4 12h16", "M4 18h16"]);
export const Search = icon([
  "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z",
  "M21 21l-4.3-4.3",
]);
export const User = icon([
  "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
  "M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
]);
export const ListIcon = icon([
  "M4 5h4v4H4z",
  "M4 15h4v4H4z",
  "M12 7h8",
  "M12 17h8",
]);
export const Layers = icon([
  "M12 2 2 7l10 5 10-5-10-5z",
  "M2 17l10 5 10-5",
  "M2 12l10 5 10-5",
]);
export const BarChart = icon(["M12 20V10", "M18 20V4", "M6 20v-4"]);
export const Grip = icon([
  "M9 6h.01",
  "M15 6h.01",
  "M9 12h.01",
  "M15 12h.01",
  "M9 18h.01",
  "M15 18h.01",
]);
export const Footprints = icon([
  "M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 1 1-4 0Z",
  "M20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6C14.6 6 14 7.8 14 9.5c0 3.1 2 5.7 2 8.7V20a2 2 0 1 0 4 0Z",
  "M16 17h4",
  "M4 13h4",
]);
export const LayoutGrid = icon([
  "M4 4h6v6H4z",
  "M14 4h6v6h-6z",
  "M4 14h6v6H4z",
  "M14 14h6v6h-6z",
]);
