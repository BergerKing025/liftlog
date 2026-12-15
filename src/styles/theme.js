const hexToRgb = (t) => {
  let s = parseInt(t.slice(1), 16);
  return [s >> 16, (s >> 8) & 255, s & 255];
};

const mixColor = (t, s, n) => {
  let a = hexToRgb(t);
  let l = hexToRgb(s);
  return (
    "#" +
    a
      .map((o, u) =>
        Math.round(o + (l[u] - o) * n)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};

const STATUS_COLORS = {
  light: {
    up: "#2E7B4E",
    hold: "#2F5E8C",
    down: "#B3402F",
    ease: "#7D5F10",
    nw: "#6B4E9B",
    stall: "#8A4F1F",
  },
  dark: {
    up: "#63C48A",
    hold: "#7DB6EA",
    down: "#F28B79",
    ease: "#D4B35A",
    nw: "#B79CE0",
    stall: "#E0A06A",
  },
};

const MONO_FONT = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';

const ROUNDED_FONT =
  'ui-rounded,"SF Pro Rounded","Nunito","Trebuchet MS",system-ui,sans-serif';

export const PALETTES = [
  {
    id: "forest",
    label: "Forest",
    blurb: "The original",
    L: {
      paper: "#EDF0ED",
      solid: "#18231E",
    },
    D: {
      paper: "#0F1512",
      solid: "#E9EEEA",
    },
  },
  {
    id: "ocean",
    label: "Ocean",
    blurb: "Cool and calm",
    L: {
      paper: "#E6EFF5",
      card: "#F8FCFE",
      ink: "#0E2433",
      muted: "#4C6475",
      line: "#C7D9E5",
      solid: "#0F4C75",
      onSolid: "#FFFFFF",
    },
    D: {
      paper: "#0A1620",
      card: "#112230",
      ink: "#E3EFF6",
      muted: "#8CA8BA",
      line: "#1F3546",
      solid: "#6CC4F2",
      onSolid: "#07121A",
    },
  },
  {
    id: "sunset",
    label: "Sunset",
    blurb: "Warm orange glow",
    L: {
      paper: "#F8EDE4",
      card: "#FFFAF5",
      ink: "#3A1E18",
      muted: "#755A50",
      line: "#E8D2C4",
      solid: "#B8420C",
      onSolid: "#FFFFFF",
    },
    D: {
      paper: "#1A100D",
      card: "#261814",
      ink: "#FBECE2",
      muted: "#BDA094",
      line: "#3C2923",
      solid: "#FB923C",
      onSolid: "#1A100D",
    },
  },
  {
    id: "grape",
    label: "Grape",
    blurb: "Deep purple",
    L: {
      paper: "#EFEAF6",
      card: "#FBF9FE",
      ink: "#241636",
      muted: "#655779",
      line: "#DBD1E9",
      solid: "#6D28D9",
      onSolid: "#FFFFFF",
    },
    D: {
      paper: "#130D1D",
      card: "#1D1530",
      ink: "#EEE7F9",
      muted: "#A394BD",
      line: "#32264A",
      solid: "#C4A1FF",
      onSolid: "#130D1D",
    },
  },
  {
    id: "rose",
    label: "Rose",
    blurb: "Soft pink",
    L: {
      paper: "#F8EBEE",
      card: "#FFF9FA",
      ink: "#3A1621",
      muted: "#7B5C66",
      line: "#ECD1D8",
      solid: "#BE185D",
      onSolid: "#FFFFFF",
    },
    D: {
      paper: "#1B0E12",
      card: "#281820",
      ink: "#FBE8ED",
      muted: "#C09DA9",
      line: "#422932",
      solid: "#F472B6",
      onSolid: "#1B0E12",
    },
  },
  {
    id: "graphite",
    label: "Graphite",
    blurb: "Stark black and white",
    r: "4px",
    L: {
      paper: "#FFFFFF",
      card: "#FFFFFF",
      ink: "#000000",
      muted: "#4D4D4D",
      line: "#000000",
      solid: "#000000",
      onSolid: "#FFFFFF",
      track: "#EBEBEB",
      knob: "#B8B8B8",
      grid: "#DDDDDD",
    },
    D: {
      paper: "#000000",
      card: "#000000",
      ink: "#FFFFFF",
      muted: "#B3B3B3",
      line: "#FFFFFF",
      solid: "#FFFFFF",
      onSolid: "#000000",
      track: "#1F1F1F",
      knob: "#555555",
      grid: "#2A2A2A",
    },
  },
  {
    id: "arcade",
    label: "Arcade",
    blurb: "Neon and pixels",
    disp: MONO_FONT,
    upper: true,
    r: "4px",
    L: {
      paper: "#FFF1DA",
      card: "#FFFDF7",
      ink: "#1B0B3A",
      muted: "#65568A",
      line: "#E6D3B1",
      solid: "#C70F69",
      onSolid: "#FFFFFF",
      up: "#0A8F60",
      hold: "#0A74A3",
      down: "#CC2C48",
      ease: "#8A6400",
      nw: "#7B2FD0",
      stall: "#A8530F",
    },
    D: {
      paper: "#0C0220",
      card: "#170A36",
      ink: "#E9F8FF",
      muted: "#A194D6",
      line: "#342068",
      solid: "#FF3D9A",
      onSolid: "#0C0220",
      up: "#2DFFB1",
      hold: "#46D9FF",
      down: "#FF6B86",
      ease: "#FFD23F",
      nw: "#C98BFF",
      stall: "#FF9F4A",
    },
  },
  {
    id: "handheld",
    label: "Handheld",
    blurb: "Old green LCD",
    disp: MONO_FONT,
    upper: true,
    r: "2px",
    L: {
      paper: "#C7D79E",
      card: "#DAE7B4",
      ink: "#0F380F",
      muted: "#3F6A2B",
      line: "#A3BA72",
      solid: "#0F380F",
      onSolid: "#DAE7B4",
      up: "#2F6A2F",
      hold: "#2B6A5A",
      down: "#8A3B1F",
      ease: "#6B5A0A",
      nw: "#4F4F8A",
      stall: "#7A4A1A",
    },
    D: {
      paper: "#0F380F",
      card: "#174517",
      ink: "#C9E08A",
      muted: "#8EB25C",
      line: "#2A642A",
      solid: "#9BBC0F",
      onSolid: "#0F380F",
      up: "#A8D14A",
      hold: "#7FCBB0",
      down: "#E89A6A",
      ease: "#D8C45A",
      nw: "#B4A0E0",
      stall: "#E0A860",
    },
  },
  {
    id: "candy",
    label: "Candy",
    blurb: "Bubblegum and mint",
    body: ROUNDED_FONT,
    disp: ROUNDED_FONT,
    r: "20px",
    L: {
      paper: "#FFE8F2",
      card: "#FFF8FC",
      ink: "#45193A",
      muted: "#85597A",
      line: "#F6C8DF",
      solid: "#E0307F",
      onSolid: "#FFFFFF",
      up: "#138F6B",
      hold: "#3A6FD8",
      down: "#D93B3B",
    },
    D: {
      paper: "#1D0F20",
      card: "#2B1830",
      ink: "#FFE8F5",
      muted: "#CFA0C5",
      line: "#482950",
      solid: "#FF8CC6",
      onSolid: "#1D0F20",
    },
  },
  {
    id: "blueprint",
    label: "Blueprint",
    blurb: "Drafting table",
    disp: MONO_FONT,
    r: "6px",
    L: {
      paper: "#E4ECF8",
      card: "#F6F9FE",
      ink: "#0D2858",
      muted: "#4A6596",
      line: "#C2D3EE",
      solid: "#0D2858",
      onSolid: "#FFFFFF",
    },
    D: {
      paper: "#0B2350",
      card: "#123068",
      ink: "#E4EEFF",
      muted: "#9AB6E6",
      line: "#2A4C8E",
      solid: "#FFD84D",
      onSolid: "#0B2350",
      up: "#7BE0A8",
      hold: "#8FC2FF",
      down: "#FF9A8A",
    },
  },
];

export function paletteVars(t, s) {
  let n = PALETTES.find((o) => o.id === t);
  if (!n || n.id === "forest") {
    return {};
  }
  let a = {
    ...STATUS_COLORS[s ? "dark" : "light"],
    ...(s ? n.D : n.L),
  };
  let l = {
    "--paper": a.paper,
    "--card": a.card,
    "--ink": a.ink,
    "--muted": a.muted,
    "--line": a.line,
    "--up": a.up,
    "--hold": a.hold,
    "--down": a.down,
    "--ease": a.ease,
    "--new": a.nw,
    "--stall": a.stall,
    "--solid": a.solid,
    "--on-solid": a.onSolid,
    "--field": s
      ? mixColor(a.paper, "#000000", 0.25)
      : mixColor(a.card, "#FFFFFF", 0.7),
    "--field-line": mixColor(a.line, a.ink, s ? 0.25 : 0.3),
    "--track": a.track || mixColor(a.paper, a.line, 0.6),
    "--done-bg": mixColor(a.card, a.up, s ? 0.22 : 0.14),
    "--done-line": mixColor(a.card, a.up, s ? 0.45 : 0.35),
    "--notice-bg": mixColor(a.card, a.ease, s ? 0.16 : 0.14),
    "--warn-bg": mixColor(a.card, a.down, s ? 0.16 : 0.12),
    "--knob": a.knob || mixColor(a.line, a.ink, 0.4),
    "--tag-good-bg": mixColor(a.card, a.up, 0.16),
    "--tag-good": s
      ? mixColor(a.up, "#FFFFFF", 0.25)
      : mixColor(a.up, a.ink, 0.25),
    "--tag-heavy-bg": mixColor(a.card, a.hold, 0.16),
    "--tag-heavy": s
      ? mixColor(a.hold, "#FFFFFF", 0.25)
      : mixColor(a.hold, a.ink, 0.25),
    "--rest-bg": s ? mixColor(a.paper, a.ink, 0.16) : a.ink,
    "--rest-fg": "#FFFFFF",
    // Charts, step marks, muscle figures and achievement badges follow the
    // palette instead of the Forest colours.
    "--chart-grid": a.grid || a.line,
    "--chart-tick": a.muted,
    "--chart-bar": a.ink,
    "--chart-line": a.hold,
    "--chart-cursor": a.track || mixColor(a.paper, a.line, 0.6),
    "--chart-dot": a.knob || mixColor(a.line, a.ink, 0.35),
    "--steps": a.up,
    "--accent": a.solid,
    "--on-accent": a.onSolid,
    "--pm-body": a.track || mixColor(a.card, a.paper, 0.3),
    "--pm-static": a.track
      ? mixColor(a.track, a.knob, 0.35)
      : mixColor(a.paper, a.line, 0.5),
    "--pm-fresh": a.knob || mixColor(a.line, a.ink, s ? 0.18 : 0.12),
  };
  if (n.disp) {
    l["--disp-font"] = n.disp;
  }
  if (n.upper) {
    l["--disp-tt"] = "uppercase";
  }
  if (n.body) {
    l["--body-font"] = n.body;
  }
  if (n.r) {
    l["--r"] = n.r;
  }
  return l;
}

export const paletteSwatches = (t) => [
  t.L.paper,
  t.L.solid,
  t.D.paper,
  t.D.solid,
];

const CHART_DARK = {
  grid: "#2C3832",
  tick: "#9AA8A0",
  bar: "#E9EEEA",
  line: "#7DB6EA",
  cursor: "#232E28",
  dot: "#5F7384",
};
const CHART_LIGHT = {
  grid: "#D3DAD4",
  tick: "#5C6A62",
  bar: "#18231E",
  line: "#2F5E8C",
  cursor: "#E3E8E3",
  dot: "#8FA0AE",
};
// Chart colours as CSS variables, so a palette can restyle them; Forest
// falls back to these.
export const chartColors = (t) => {
  let c = t ? CHART_DARK : CHART_LIGHT;
  let o = {};
  Object.keys(c).forEach((k) => (o[k] = `var(--chart-${k}, ${c[k]})`));
  return o;
};
