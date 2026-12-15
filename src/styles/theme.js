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

const SERIF_FONT =
  'ui-serif,"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';

const GEO_FONT =
  '"Avenir Next","Futura","Century Gothic","Trebuchet MS",system-ui,sans-serif';

// Each palette sets the page, the data colours (calendar, bars, charts),
// its own status colours and a highlight. Optional: disp/body fonts,
// upper (uppercase headings) and r (corner radius).
export const PALETTES = [
  {
    id: "forest",
    label: "Forest",
    blurb: "The original",
    L: { paper: "#EDF0ED", solid: "#18231E" },
    D: { paper: "#0F1512", solid: "#E9EEEA" },
  },
  {
    id: "ocean",
    label: "Ocean",
    blurb: "Deep blue and coral",
    r: "16px",
    L: {
      paper: "#E3EEF6",
      card: "#F7FBFE",
      ink: "#0B2233",
      muted: "#4A6476",
      line: "#C3D7E5",
      solid: "#0F5C8C",
      onSolid: "#FFFFFF",
      data: "#1479B8",
      tape: "#FF8A5B",
      onTape: "#FFFFFF",
      up: "#0F7F6E",
      hold: "#3A5FCD",
      down: "#C2413A",
      ease: "#8A6A12",
      nw: "#6A4FB0",
      stall: "#B0602A",
    },
    D: {
      paper: "#08141E",
      card: "#0F202E",
      ink: "#E1EEF6",
      muted: "#8CA9BC",
      line: "#1E3648",
      solid: "#5EC2F2",
      onSolid: "#061019",
      data: "#5EC2F2",
      tape: "#FF9A6B",
      onTape: "#061019",
      up: "#4FD6BE",
      hold: "#8FA8FF",
      down: "#FF8A80",
      ease: "#E6C366",
      nw: "#B9A4FF",
      stall: "#F2A46B",
    },
  },
  {
    id: "sunset",
    label: "Sunset",
    blurb: "Warm orange, serif titles",
    disp: SERIF_FONT,
    r: "10px",
    L: {
      paper: "#F7ECE2",
      card: "#FFFAF4",
      ink: "#3A1D14",
      muted: "#7A5A4C",
      line: "#E9D1C1",
      solid: "#B5420F",
      onSolid: "#FFFFFF",
      data: "#D2601A",
      tape: "#E8A100",
      onTape: "#3A1D14",
      up: "#5E7F1A",
      hold: "#2F6A8C",
      down: "#B3262E",
      ease: "#8A5A00",
      nw: "#8A3F8C",
      stall: "#9A4A18",
    },
    D: {
      paper: "#1A0F0B",
      card: "#271813",
      ink: "#FBEBDF",
      muted: "#C1A091",
      line: "#3E2A22",
      solid: "#FF9A4D",
      onSolid: "#1A0F0B",
      data: "#FF9A4D",
      tape: "#FFD24D",
      onTape: "#1A0F0B",
      up: "#B6D66A",
      hold: "#7FC2E6",
      down: "#FF7A70",
      ease: "#F0C060",
      nw: "#E09AE3",
      stall: "#F0A070",
    },
  },
  {
    id: "grape",
    label: "Grape",
    blurb: "Deep purple, geometric type",
    disp: GEO_FONT,
    body: GEO_FONT,
    r: "12px",
    L: {
      paper: "#EEE8F7",
      card: "#FBF9FE",
      ink: "#231536",
      muted: "#64567A",
      line: "#DAD0EA",
      solid: "#6326C9",
      onSolid: "#FFFFFF",
      data: "#7B3FE4",
      tape: "#D9469E",
      onTape: "#FFFFFF",
      up: "#1E8A5E",
      hold: "#2E6BC2",
      down: "#C4305A",
      ease: "#8A6400",
      nw: "#B0309A",
      stall: "#A8551A",
    },
    D: {
      paper: "#120C1C",
      card: "#1C142E",
      ink: "#EFE7FA",
      muted: "#A495BF",
      line: "#33274B",
      solid: "#C2A0FF",
      onSolid: "#120C1C",
      data: "#B48CFF",
      tape: "#F28AD0",
      onTape: "#120C1C",
      up: "#5ED39A",
      hold: "#86B4FF",
      down: "#FF7FA2",
      ease: "#E8C45E",
      nw: "#F08AD8",
      stall: "#F0A468",
    },
  },
  {
    id: "rose",
    label: "Rose",
    blurb: "Soft pink, serif titles",
    disp: SERIF_FONT,
    r: "18px",
    L: {
      paper: "#F8EAEE",
      card: "#FFF8FA",
      ink: "#3A1521",
      muted: "#7D5B67",
      line: "#EDD0D8",
      solid: "#B4174F",
      onSolid: "#FFFFFF",
      data: "#D63A72",
      tape: "#F08A5D",
      onTape: "#FFFFFF",
      up: "#1F7F6A",
      hold: "#5A5FC0",
      down: "#B8322A",
      ease: "#8A5E0A",
      nw: "#8A3FB0",
      stall: "#A8531F",
    },
    D: {
      paper: "#1A0D12",
      card: "#27171F",
      ink: "#FBE7EE",
      muted: "#C29DAB",
      line: "#432833",
      solid: "#F577AE",
      onSolid: "#1A0D12",
      data: "#F577AE",
      tape: "#FFB866",
      onTape: "#1A0D12",
      up: "#62D1B2",
      hold: "#A3A7FF",
      down: "#FF8A7A",
      ease: "#EBC46A",
      nw: "#D49AFF",
      stall: "#F2A878",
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
      data: "#000000",
      dataLow: "#9A9A9A",
      tape: "#000000",
      onTape: "#FFFFFF",
      track: "#EBEBEB",
      knob: "#B8B8B8",
      grid: "#DDDDDD",
      up: "#1F7A3E",
      hold: "#2B4FA8",
      down: "#C21F1F",
      ease: "#7A5C00",
      nw: "#5B3FA0",
      stall: "#8A4A10",
    },
    D: {
      paper: "#000000",
      card: "#000000",
      ink: "#FFFFFF",
      muted: "#B3B3B3",
      line: "#FFFFFF",
      solid: "#FFFFFF",
      onSolid: "#000000",
      data: "#FFFFFF",
      dataLow: "#6E6E6E",
      tape: "#FFFFFF",
      onTape: "#000000",
      track: "#1F1F1F",
      knob: "#555555",
      grid: "#2A2A2A",
      up: "#5FD38A",
      hold: "#8FB0FF",
      down: "#FF6B6B",
      ease: "#E8C45E",
      nw: "#C3A4FF",
      stall: "#F0A468",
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
      data: "#0A74A3",
      tape: "#13C27A",
      onTape: "#FFFFFF",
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
      data: "#46D9FF",
      tape: "#2DFFB1",
      onTape: "#0C0220",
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
    body: MONO_FONT,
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
      data: "#306230",
      tape: "#8BAC0F",
      onTape: "#0F380F",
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
      data: "#9BBC0F",
      tape: "#9BBC0F",
      onTape: "#0F380F",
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
      data: "#17A884",
      tape: "#3FCFA8",
      onTape: "#1E2A26",
      up: "#138F6B",
      hold: "#3A6FD8",
      down: "#D93B3B",
      ease: "#8A6000",
      nw: "#9A3FD0",
      stall: "#C0621A",
    },
    D: {
      paper: "#1D0F20",
      card: "#2B1830",
      ink: "#FFE8F5",
      muted: "#CFA0C5",
      line: "#482950",
      solid: "#FF8CC6",
      onSolid: "#1D0F20",
      data: "#6FE0C2",
      tape: "#6FE0C2",
      onTape: "#1D0F20",
      up: "#6FE0C2",
      hold: "#8FB4FF",
      down: "#FF8A8A",
      ease: "#F0CC6A",
      nw: "#D9A0FF",
      stall: "#FFAA70",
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
      data: "#1E5BC6",
      tape: "#3D8BFF",
      onTape: "#FFFFFF",
      up: "#1A7A5A",
      hold: "#1E5BC6",
      down: "#C0392B",
      ease: "#8A6A00",
      nw: "#5B45B0",
      stall: "#A3561A",
    },
    D: {
      paper: "#0B2350",
      card: "#123068",
      ink: "#E4EEFF",
      muted: "#9AB6E6",
      line: "#2A4C8E",
      solid: "#FFD84D",
      onSolid: "#0B2350",
      data: "#8FC2FF",
      tape: "#FFD84D",
      onTape: "#0B2350",
      up: "#7BE0A8",
      hold: "#8FC2FF",
      down: "#FF9A8A",
      ease: "#FFD84D",
      nw: "#C3B0FF",
      stall: "#FFB07A",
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
    "--tape": a.tape || "#F4C20D",
    "--on-tape": a.onTape || "#18231E",
    // Charts, step marks, muscle figures and achievement badges follow the
    // palette instead of the Forest colours.
    "--chart-grid": a.grid || a.line,
    "--chart-tick": a.muted,
    "--chart-bar": a.solid,
    "--chart-line": a.data || a.hold,
    "--chart-cursor": a.track || mixColor(a.paper, a.line, 0.6),
    "--chart-dot": a.knob || mixColor(a.line, a.ink, 0.35),
    "--steps": a.tape || a.up,
    "--steps-bar": a.data || a.solid,
    "--data": a.data || a.solid,
    "--data-low": a.dataLow || mixColor(a.data || a.solid, a.card, 0.55),
    "--data-band": mixColor(a.card, a.data || a.solid, s ? 0.22 : 0.16),
    "--frozen": a.hold,
    "--mb-bar": a.dataLow || mixColor(a.data || a.solid, a.card, 0.55),
    "--mb-hover": mixColor(a.data || a.solid, a.card, 0.3),
    "--stp-bar": a.dataLow || mixColor(a.data || a.solid, a.card, 0.55),
    "--maxdb": mixColor(a.muted, a.ink, 0.4),
    "--home-today": mixColor(a.card, a.solid, 0.18),
    "--pm-l1": mixColor(a.card, a.down, s ? 0.35 : 0.3),
    "--pm-l2": mixColor(a.card, a.down, s ? 0.6 : 0.55),
    "--pm-l3": mixColor(a.card, a.down, 0.85),
    "--pm-l4": s
      ? mixColor(a.down, "#FFFFFF", 0.1)
      : mixColor(a.down, a.ink, 0.3),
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
