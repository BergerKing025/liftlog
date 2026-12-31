import React, { useEffect, useRef, useState } from "react";
import { TYPE_COLORS } from "../../data/kaiju.js";
import { KAIJU_FILES } from "../../data/kaijuFiles.js";

// A sprite's URL, versioned by its content so caches never serve an old copy.
export const kaijuSrc = (f) =>
  "kaiju/" + f + (KAIJU_FILES[f] ? "?v=" + KAIJU_FILES[f] : "");

// Fetch every sprite once, quietly, so the recap and Bestiary draw instantly
// (the service worker keeps them).
export function preloadKaiju() {
  for (let f of Object.keys(KAIJU_FILES)) new Image().src = kaijuSrc(f);
}

// The sprite file to show now for a kaiju with an idle animation (sp.anim):
// steps through its frames on their timings, looping. Without one, or with
// Reduce Motion on, it's just the sprite.
export function useKaijuFrame(sp) {
  let anim = sp && sp.art && sp.anim;
  let taps = (anim && anim.taps) || [];
  // `tap`: which tap reaction is playing (0 = none, n = taps[n - 1]).
  let [tap, setTap] = useState(0);
  // Taps take turns; `tapOrder` sets a custom cycle.
  let tapNow = useRef(0);
  let tapCount = useRef(0);
  // `tapWhen[n]`: the idle steps tap n may start on. A tap that comes at any
  // other moment waits (queued) until the idle reaches one of them.
  let queued = useRef(0);
  let idleAt = useRef(0);
  let canStart = (n, i) =>
    !anim.tapWhen || !anim.tapWhen[n] || anim.tapWhen[n].includes(i);
  let [state, setState] = useState({ tap: 0, i: 0 });
  let still =
    typeof window !== "undefined" &&
    window.matchMedia &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    if (!anim || still) return;
    // A tap plays its reaction once, then the idle loop starts over.
    let cur = tap;
    let i = 0;
    let t;
    setState({ tap: cur, i });
    let startQueued = () => {
      if (cur || !queued.current || !canStart(queued.current - 1, i))
        return false;
      let q = queued.current;
      queued.current = 0;
      setTap(q);
      return true;
    };
    if (!cur) idleAt.current = 0;
    if (startQueued()) return;
    let next = () => {
      let steps = cur ? taps[cur - 1] : anim.seq;
      t = setTimeout(() => {
        i += 1;
        if (i >= steps.length) {
          if (cur) {
            cur = 0;
            tapNow.current = 0;
            setTap(0);
          }
          i = 0;
        }
        if (!cur) {
          idleAt.current = i;
          if (startQueued()) return;
        }
        setState({ tap: cur, i });
        next();
      }, steps[i][1]);
    };
    next();
    return () => clearTimeout(t);
  }, [anim, still, tap]);
  let poke =
    taps.length && !still
      ? () => {
          if (tapNow.current) return;
          let order = anim.tapOrder;
          // In turn (or in `tapOrder`'s order), never at random.
          let k = tapCount.current++;
          let n = order ? order[k % order.length] : k % taps.length;
          tapNow.current = n + 1;
          if (canStart(n, idleAt.current)) setTap(n + 1);
          else queued.current = n + 1;
        }
      : null;
  if (!anim || still) return [sp && sp.art, poke];
  let steps = state.tap ? taps[state.tap - 1] : anim.seq;
  return [anim.frames[steps[state.i % steps.length][0]], poke];
}

// Sprites are drawn at 64 x 64 (a big final form can use a larger canvas,
// set as `canvas`) and only ever scaled by whole steps (or 1.5, which is a
// whole step on 2x screens), so the pixels stay crisp.

const SCENE_W = 118;
const SCENE_H = 125;
const PLATFORM_Y = 101; // the platform's middle, in scene pixels
const PLATFORM_X = 59;
const [SCENE_FULL_W, SCENE_FULL_H, PLATFORM_FULL_X, PLATFORM_FULL_Y] = [
  SCENE_W,
  SCENE_H,
  PLATFORM_X,
  PLATFORM_Y,
];

export function TypeChip({ type, small }) {
  return (
    <span
      className={"kj-type" + (small ? " sm" : "")}
      style={{ background: TYPE_COLORS[type] || "#5C6A62" }}
    >
      {type}
    </span>
  );
}

// A kaiju without art yet: its first letter on its type color.
function Placeholder({ sp, size, silhouette }) {
  let c = TYPE_COLORS[sp.types[0]] || "#5C6A62";
  let c2 = TYPE_COLORS[sp.types[1] || sp.types[0]] || c;
  let fill = typeof size !== "number";
  return (
    <span
      className={
        "kj-ph" + (fill ? " fill" : "") + (silhouette ? " kj-sil" : "")
      }
      style={{
        width: fill ? "100%" : size,
        height: fill ? "auto" : size,
        fontSize: fill ? void 0 : Math.round(size * 0.5),
        background: `linear-gradient(135deg, ${c}, ${c2})`,
      }}
      aria-hidden="true"
    >
      {silhouette ? "" : sp.name[0]}
    </span>
  );
}

// Trimmed sprite for lists and cards, sized to look about the same for
// every kaiju (small sprites get 1.5x).
// `silhouette`: a dark shape only, for kaiju not met yet.
export function KaijuThumb({ sp, box = 64, silhouette, grow }) {
  if (!sp.art)
    return (
      <Placeholder
        sp={sp}
        size={Math.round(box * 0.8)}
        silhouette={silhouette}
      />
    );
  // Sprites 46 px or bigger show at 1x, smaller ones at 1.5x.
  let k = Math.max(sp.tw, sp.th) >= 46 ? 1 : 1.5;
  // `grow`: the biggest of 2x, 1.5x, 1x (crisp on 2x screens) that fits that
  // many pixels; ignores `box` (a Gymdex tile).
  if (grow && sp.art) {
    let big = Math.max(sp.tw, sp.th);
    k = [2, 1.5, 1].find((x) => big * x <= grow) || grow / big;
    return (
      <img
        className={"kj-px" + (silhouette ? " kj-sil" : "")}
        src={kaijuSrc(sp.art + "-t.png")}
        alt=""
        height={Math.round(sp.th * k)}
        style={{ width: "auto" }}
      />
    );
  }
  if (box >= 100) k *= 2;
  // Small boxes, or a sprite much bigger than its box: shrink to fit (a little
  // soft, but rare). Up to 8 px over the box is fine.
  if (box < 56 || (box < 100 && Math.max(sp.tw, sp.th) * k > box + 8))
    k = Math.min(k, box / Math.max(sp.tw, sp.th));
  return (
    <img
      className={"kj-px" + (silhouette ? " kj-sil" : "")}
      src={kaijuSrc(sp.art + "-t.png")}
      alt=""
      // Height only: the width follows the image itself, so a sprite whose
      // file changed while the app was open is never stretched.
      height={Math.round(sp.th * k)}
      style={{ width: "auto" }}
    />
  );
}

// The battle scene with the kaiju on its platform. `crop` hides that many
// scene pixels from the top (the sky) for a shorter banner.
// One crop for every banner, so the scene is always the same size: as much
// sky as possible while the tallest form still keeps 2 pixels above its head.
export function bannerCrop(forms) {
  let c = 35;
  for (let sp of forms) {
    if (!sp.art) continue;
    let headTop =
      PLATFORM_Y - sp.foot - (sp.float ? 7 : 0) + (sp.foot - sp.th + 1);
    // An animation frame can reach higher than the trimmed box.
    headTop -= (sp.anim && sp.anim.reach) || 0;
    c = Math.min(c, headTop - 2);
  }
  return Math.max(0, c);
}

// `plain`: a bare window (the Gymdex page's) instead of the city scene: a
// wider grid of the same pixel size with the platform near the bottom.
const PLAIN = { w: 90, h: 72, px: 45, py: 64 };

export function KaijuStage({ sp, crop = 0, plain, children, className = "" }) {
  let SCENE_W = plain ? PLAIN.w : SCENE_FULL_W;
  let SCENE_H = plain ? PLAIN.h : SCENE_FULL_H;
  let PLATFORM_X = plain ? PLAIN.px : PLATFORM_FULL_X;
  let PLATFORM_Y = plain ? PLAIN.py : PLATFORM_FULL_Y;
  if (plain) crop = 0;
  let [frame, poke] = useKaijuFrame(sp);
  let pct = (v, of) => (v / of) * 100 + "%";
  let canvas = sp.canvas || 64;
  let spriteTop = sp.art
    ? PLATFORM_Y - sp.foot - (sp.float ? 7 : 0)
    : PLATFORM_Y - 30;
  let h = SCENE_H - crop;
  // A pixel-art shadow on the platform, on the scene's own pixel grid: a bit
  // wider than the feet when standing, smaller when floating. Rows of a flat
  // ellipse, one even shade.
  // A wide-stanced form can set its own `shadow` width (and `shadowH`).
  let shadowW =
    (sp.anim && sp.anim.shadows && sp.anim.shadows[frame]) ||
    (sp.shadow > 0
      ? sp.shadow
      : sp.art
        ? Math.round(sp.tw * (sp.float ? 0.6 : 0.78))
        : 24);
  shadowW += shadowW % 2;
  const SH_H = sp.shadowH || 5;
  let shadowX = PLATFORM_X - shadowW / 2 + 1;
  // `shadowLift` moves it up that many rows (more of it behind the body).
  let shadowY =
    PLATFORM_Y - 3 - Math.floor((SH_H - 5) / 2) - (sp.shadowLift || 0);
  // The shadow is a set of scene pixels: flat ellipses merged into one shape,
  // drawn in one even shade (so overlaps don't get darker).
  let px = new Set();
  let ellipse = (x, y, w, hh) => {
    x = Math.round(x);
    y = Math.round(y);
    for (let r = 0; r < hh; r++) {
      let t = (r + 0.5 - hh / 2) / (hh / 2);
      let half = Math.round((w / 2) * Math.sqrt(1 - t * t));
      for (let c = w / 2 - half; c < w / 2 + half; c++)
        px.add((y + r) * 1000 + x + c);
    }
  };
  // `shadow: 0` drops the body shadow (for a form whose body isn't centred);
  // its contacts then make the whole shadow.
  if (sp.shadow !== 0) ellipse(shadowX, shadowY, shadowW, SH_H);
  // A form that stands on points at different depths (fists, feet) can list
  // `contacts`: [centre x, width, bottom row, height = 6] in its own canvas pixels. Each
  // adds a small shadow right under it, joined to the body's shadow.
  let spriteLeft = PLATFORM_X - canvas / 2;
  if (sp.art && sp.contacts)
    for (let [cx, w, yb, ch = 6] of (sp.anim &&
      sp.anim.contactsBy &&
      sp.anim.contactsBy[frame]) ||
      sp.contacts) {
      w += w % 2;
      ellipse(spriteLeft + cx - w / 2 + 0.5, spriteTop + yb + 2 - ch, w, ch);
    }
  let runs = [];
  for (let k of [...px].sort((p, q) => p - q)) {
    let y = Math.floor(k / 1000),
      x = k % 1000,
      last = runs[runs.length - 1];
    if (last && last.y === y && last.x + last.w === x) last.w++;
    else runs.push({ y, x, w: 1 });
  }
  let shadows = (
    <svg
      className="kj-shadow"
      viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ left: 0, top: 0, width: "100%", height: "100%" }}
    >
      {runs.map((q) => (
        <rect
          key={q.y * 1000 + q.x}
          x={q.x}
          y={q.y}
          width={q.w}
          height={1.02}
        />
      ))}
    </svg>
  );
  return (
    <div
      className={"kj-stage " + className + (poke ? " pokable" : "")}
      style={{ aspectRatio: `${SCENE_W} / ${h}` }}
      onClick={poke || undefined}
    >
      <div
        className="kj-scene"
        style={{ aspectRatio: `${SCENE_W} / ${SCENE_H}` }}
      >
        {!plain && (
          <img className="kj-px kj-bg" src={kaijuSrc("scene.png")} alt="" />
        )}
        {shadows}
        {sp.art ? (
          <img
            className="kj-px kj-sprite"
            src={kaijuSrc(frame + ".png")}
            alt={sp.name}
            style={{
              left: pct(PLATFORM_X - canvas / 2, SCENE_W),
              top: pct(spriteTop, SCENE_H),
              width: pct(canvas, SCENE_W),
            }}
          />
        ) : (
          <span
            className="kj-sprite kj-sprite-ph"
            style={{
              left: pct(PLATFORM_X - 14, SCENE_W),
              top: pct(spriteTop, SCENE_H),
              width: pct(28, SCENE_W),
            }}
          >
            <Placeholder sp={sp} size="fill" />
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
