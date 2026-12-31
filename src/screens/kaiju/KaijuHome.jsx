import React, { useLayoutEffect, useRef, useState } from "react";
import {
  EVOLVE_AT,
  TYPE_COLORS,
  formArt,
  formBySlug,
  dexNum,
  fmtDex,
} from "../../data/kaiju.js";
import {
  STARTERS,
  TEAM_SIZE,
  addToTeam,
  chooseStarter,
  displayName,
  levelInfo,
  removeFromTeam,
  speciesOf,
  stageFor,
} from "../../logic/kaiju.js";
import { navigate } from "../../lib/router.js";
import { X as XIcon } from "../../ui/icons.jsx";
import { KaijuThumb, TypeChip, kaijuSrc } from "./KaijuArt.jsx";
import { today } from "../../lib/format.js";

// The Kaiju tab: Team (who comes to workouts), Collection (every kaiju you
// own) and the Gymdex (every kaiju there is).
export const kaijuTeamHref = "#/kaiju";
export const kaijuCollectionHref = "#/kaiju/collection";
export const kaijuPickHref = "#/kaiju/pick";

export function KaijuSwitch({ on }) {
  return (
    <div className="seg viewseg" role="group" aria-label="Show">
      {[
        ["team", "Team", kaijuTeamHref],
        ["collection", "Collection", kaijuCollectionHref],
        ["gymdex", "Gymdex", "#/gymdex"],
      ].map(([k, label, href]) => (
        <button
          key={k}
          className={"segb" + (on === k ? " on" : "")}
          aria-pressed={on === k}
          onClick={() => navigate(href)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const open = (key) => navigate("#/kaiju/" + key);

function TeamCard({ S, id, update, notify }) {
  let k = S.kaiju;
  let sp = speciesOf(k, id);
  let o = k.owned[id];
  let li = levelInfo(o.xp);
  let stage = stageFor(sp, o.xp);
  let next = stage < sp.forms.length - 1 ? EVOLVE_AT[stage] : null;
  return (
    <div className="kj-tcard kj-teamcard">
      <button
        className="kj-teamopen"
        aria-label={"Open " + displayName(sp, o)}
        onClick={() => open(id)}
      >
        <div className="kj-tthumb">
          <KaijuThumb sp={formArt(sp, stage)} />
        </div>
        <div className="kj-tbody">
          <div className="kj-trow">
            <span className="kj-tname">{displayName(sp, o)}</span>
            <span className="kj-tlv">Lv {li.lv}</span>
          </div>
          <div className="kj-types">
            {sp.types.map((t) => (
              <TypeChip key={t} type={t} />
            ))}
          </div>
          <div className="kj-bar" aria-hidden="true">
            <i
              className="kj-bar-old"
              style={{ width: (li.into / li.need) * 100 + "%" }}
            />
          </div>
          <div className="kj-tsub">
            {li.need - li.into} XP to Lv {li.lv + 1}
            {next ? ` · evolves at Lv ${next}` : ""}
          </div>
        </div>
      </button>
      {k.team.length > 1 && (
        <button
          className="kj-teamx"
          aria-label={"Take " + displayName(sp, o) + " off the team"}
          onClick={() => {
            update((s) => removeFromTeam(s, id));
            notify(`${displayName(sp, o)} left your team.`);
          }}
        >
          <XIcon size={16} />
        </button>
      )}
    </div>
  );
}

export function TeamScreen({ S, update, notify }) {
  let k = S.kaiju;
  let team = k.team.filter((t) => k.owned[t]);
  return (
    <div className="stack kj-page">
      <KaijuSwitch on="team" />
      <div className="kj-head">
        <h1 className="disp kj-h1">Your Team</h1>
        <span className="small muted">
          <b className="kj-ink">{team.length}</b> of {TEAM_SIZE}
        </span>
      </div>
      <p className="muted small kj-lead">
        Your team comes to every workout and earns XP. Sets that work a kaiju's
        muscles earn it bonus XP.
      </p>
      <div className="kj-teamlist">
        {team.map((id) => (
          <TeamCard key={id} S={S} id={id} update={update} notify={notify} />
        ))}
        {Array.from({ length: TEAM_SIZE - team.length }, (_, i) => (
          <button
            key={"open" + i}
            className="kj-open kj-openbtn"
            onClick={() => navigate(kaijuPickHref)}
          >
            <span className="kj-open-plus" aria-hidden="true">
              +
            </span>
            <span>
              <b>Open slot</b>
              <br />
              Pick a kaiju from your collection.
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

const SORTS = [
  ["level", "Level"],
  ["new", "Newest"],
  ["dex", "Gymdex #"],
];

export function CollectionScreen({ S, update, notify, pick, only }) {
  let k = S.kaiju;
  let [sort, setSort] = useState("level");
  // `only`: a form's link name (from its Gymdex page); shows just that form.
  let onlyForm = only && formBySlug(only);
  let ids = Object.keys(k.owned).filter((id) => {
    let sp = speciesOf(k, id);
    if (!sp) return false;
    if (!onlyForm) return true;
    return (
      sp === onlyForm.sp && stageFor(sp, k.owned[id].xp) === onlyForm.stage
    );
  });
  let dexOf = (id) => {
    let sp = speciesOf(k, id);
    return dexNum(sp.id, stageFor(sp, k.owned[id].xp));
  };
  ids.sort((a, b) => {
    let oa = k.owned[a];
    let ob = k.owned[b];
    if (sort === "new")
      return (
        String(ob.met || "").localeCompare(String(oa.met || "")) ||
        ob.xp - oa.xp
      );
    if (sort === "dex") return dexOf(a) - dexOf(b) || ob.xp - oa.xp;
    return ob.xp - oa.xp || dexOf(a) - dexOf(b);
  });
  let full = k.team.length >= TEAM_SIZE;
  let choose = (id) => {
    let sp = speciesOf(k, id);
    let o = k.owned[id];
    if (k.team.includes(id)) return;
    update((s) => addToTeam(s, id));
    notify(`${displayName(sp, o)} joined your team.`);
    navigate(kaijuTeamHref, { replace: true });
  };
  return (
    <div className="stack kj-page">
      {!pick && <KaijuSwitch on="collection" />}
      <div className="kj-head">
        <h1 className="disp kj-h1">{pick ? "Pick a Kaiju" : "Collection"}</h1>
        <span className="small muted">
          <b className="kj-ink">{ids.length}</b> kaiju
        </span>
      </div>
      {pick && (
        <p className="muted small kj-lead">
          {full
            ? "Your team is full. Take someone off it first."
            : "Tap a kaiju to add it to your team."}
        </p>
      )}
      <div className="kj-filters" role="group" aria-label="Sort">
        {onlyForm && (
          <button
            className="kj-filter on kj-only"
            aria-label={
              "Showing only " + onlyForm.sp.forms[onlyForm.stage] + ". Show all"
            }
            onClick={() => navigate(kaijuCollectionHref, { replace: true })}
          >
            {onlyForm.sp.forms[onlyForm.stage]}{" "}
            <XIcon size={13} aria-hidden="true" />
          </button>
        )}
        {SORTS.map(([id, label]) => (
          <button
            key={id}
            className={"kj-filter" + (sort === id ? " on" : "")}
            aria-pressed={sort === id}
            onClick={() => setSort(id)}
          >
            {label}
          </button>
        ))}
        {pick && (
          <button
            className="kj-filter"
            onClick={() => navigate(kaijuTeamHref, { replace: true })}
          >
            Cancel
          </button>
        )}
      </div>
      <div className="kj-grid">
        {ids.map((id) => {
          let sp = speciesOf(k, id);
          let o = k.owned[id];
          let stage = stageFor(sp, o.xp);
          let name = displayName(sp, o);
          let onTeam = k.team.includes(id);
          let off = pick && (onTeam || full);
          return (
            <button
              key={id}
              className={"kj-tile" + (off ? " off" : "")}
              disabled={off}
              onClick={() => (pick ? choose(id) : open(id))}
            >
              <span className="kj-num">{fmtDex(dexNum(sp.id, stage))}</span>
              {onTeam && <span className="kj-teamtag">TEAM</span>}
              <span className="kj-tile-art">
                <KaijuThumb sp={formArt(sp, stage)} />
              </span>
              <span
                className={"kj-tile-name" + (name.length > 10 ? " long" : "")}
              >
                {name}
              </span>
              <span className="kj-tile-lv">Lv {levelInfo(o.xp).lv}</span>
              <span className="kj-stripe" aria-hidden="true">
                {sp.types.map((t) => (
                  <i key={t} style={{ background: TYPE_COLORS[t] }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// The spotlit room behind the starters, drawn as pixel art: the scene is
// worked out on a grid of 4-screen-pixel squares (the sprites' size) in a few
// flat shades, with a checker dither where one shade meets the next.
const SPOT_SHADES = [
  "#0b0f0d",
  "#101512",
  "#151b18",
  "#1c231f",
  "#252d28",
  "#303933",
  "#3d4740",
  "#4d574f",
];
const BAYER = [
  [0, 0.5],
  [0.75, 0.25],
];
function SpotScene() {
  let ref = useRef(null);
  useLayoutEffect(() => {
    let cv = ref.current;
    if (!cv) return;
    let draw = () => {
      let box = cv.parentElement.getBoundingClientRect();
      let w = Math.max(1, Math.ceil(box.width / 4));
      let h = Math.max(1, Math.ceil(box.height / 4));
      cv.width = w;
      cv.height = h;
      let ctx = cv.getContext("2d");
      let cx = (w - 1) / 2;
      let fy = h * 0.82; // floor spot, under the front starter's feet
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          let t = y / h;
          let L = 2.6 - 2.2 * t; // the room: lighter at the top
          // The cone of light from above, widening downwards.
          let half = w * (0.11 + 0.31 * Math.min(1, t / 0.82));
          let halfF = w * 0.42; // the cone's width where it meets the floor
          let ry = h * 0.1;
          let dx = x - cx;
          let inCone =
            y < fy
              ? (half - Math.abs(dx)) / 3
              : (1 - (dx / halfF) ** 2 - ((y - fy) / ry) ** 2) * 6;
          let edge = Math.min(1, Math.max(0, inCone));
          L += edge * (2.6 - 1.4 * Math.min(t, 0.82));
          // The lit spot on the floor.
          let fx = dx / (w * 0.33);
          let fz = (y - fy) / ry;
          let d = fx * fx + fz * fz;
          if (d < 1) L += 2.4 * (1 - d);
          let i = Math.floor(L + BAYER[y % 2][x % 2]);
          ctx.fillStyle =
            SPOT_SHADES[Math.max(0, Math.min(SPOT_SHADES.length - 1, i))];
          ctx.fillRect(x, y, 1, 1);
        }
    };
    draw();
    let ro = new ResizeObserver(draw);
    ro.observe(cv.parentElement);
    return () => ro.disconnect();
  }, []);
  return <canvas ref={ref} className="kj-spot-scene" aria-hidden="true" />;
}

// A pixel-art arrow button face (10x10 grid, 4 px squares).
function PixelArrow({ dir }) {
  let pts = [
    [5, 2],
    [6, 2],
    [4, 3],
    [5, 3],
    [3, 4],
    [4, 4],
    [3, 5],
    [4, 5],
    [4, 6],
    [5, 6],
    [5, 7],
    [6, 7],
  ];
  if (dir === "r") pts = pts.map(([x, y]) => [9 - x, y]);
  return (
    <svg
      viewBox="0 0 10 10"
      width="40"
      height="40"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path className="kj-pa-fill" d="M1 1h8v8H1z" />
      <path
        className="kj-pa-edge"
        d="M1 0h8v1H1zM1 9h8v1H1zM0 1h1v8H0zM9 1h1v8H9z"
      />
      {pts.map(([x, y]) => (
        <rect
          key={x + "," + y}
          className="kj-pa-ink"
          x={x}
          y={y}
          width="1"
          height="1"
        />
      ))}
    </svg>
  );
}

// The same pixel-ellipse shadow the Gymdex stage draws (78% of the sprite's
// width, 5 rows, centred on its feet), at k times size.
function PixelShadow({ sp, k }) {
  // Same width rule as the Gymdex stage (a form may set its own `shadow`).
  let w = sp.shadow > 0 ? sp.shadow : sp.art ? Math.round(sp.tw * 0.78) : 24;
  w += w % 2;
  let h = 5;
  let rows = Array.from({ length: h }, (_, r) => {
    let t = (r + 0.5 - h / 2) / (h / 2);
    let half = Math.round((w / 2) * Math.sqrt(1 - t * t));
    return { r, x: w / 2 - half, w: half * 2 };
  });
  return (
    <svg
      className="kj-spot-sh"
      viewBox={`0 0 ${w} ${h}`}
      width={w * k}
      height={h * k}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.map((q) => (
        <rect key={q.r} x={q.x} y={q.r} width={q.w} height={1.02} />
      ))}
    </svg>
  );
}

// First visit to the Kaiju tab: pick one of the three starters. All three
// stand on one spotlit stage, as if on an invisible turntable; the arrows (or
// tapping one at the back) turn it to bring another to the front.
export function StarterScreen({ S, update, notify }) {
  let [sel, setSel] = useState(0);
  let [ask, setAsk] = useState(false);
  let n = STARTERS.length;
  let sp = STARTERS[sel];
  let turn = (d) => {
    setSel((x) => (x + d + n) % n);
    setAsk(false);
  };
  let pick = () => {
    update((s) => chooseStarter(s, sp.id, today(), ""));
    notify(`${sp.name} joined your team!`);
  };
  // Fill the screen down to the tab bar, whatever sits above (banners).
  let ref = useRef(null);
  useLayoutEffect(() => {
    let fit = () => {
      let el = ref.current;
      if (!el) return;
      let nav = document.querySelector(".nav");
      let bottom = nav ? nav.getBoundingClientRect().height + 8 : 24;
      window.scrollTo(0, 0);
      let top = el.getBoundingClientRect().top;
      el.style.height = Math.max(420, window.innerHeight - top - bottom) + "px";
    };
    // The whole screen fits, so the page itself doesn't scroll or bounce.
    let html = document.documentElement;
    let prev = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.classList.add("kj-noscroll");
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      html.style.overflow = prev[0];
      document.body.style.overflow = prev[1];
      document.body.classList.remove("kj-noscroll");
    };
  }, []);
  return (
    <div className="kj-page kj-starter" ref={ref}>
      <h1 className="disp kj-h1">Choose Your Starter</h1>
      <p className="muted small kj-lead">
        Your starter leads your team and grows with every workout.
      </p>
      <div className={"kj-spot" + (ask ? " asking" : "")} aria-label="Starters">
        <SpotScene />
        {STARTERS.map((x, i) => {
          let pos = (i - sel + n) % n; // 0 front, 1 back right, 2 back left
          let a = formArt(x, 0);
          return (
            <button
              key={x.id}
              className={"kj-spot-k p" + pos}
              aria-label={x.name}
              aria-current={pos === 0}
              tabIndex={pos === 0 ? -1 : 0}
              onClick={() => pos && turn(pos === 1 ? 1 : -1)}
            >
              <PixelShadow sp={a} k={4} />
              {a.art ? (
                <img
                  className="kj-px"
                  src={kaijuSrc(a.art + "-t.png")}
                  alt=""
                  height={a.th * 4}
                  style={{ width: "auto" }}
                />
              ) : (
                <KaijuThumb sp={a} box={72} />
              )}
            </button>
          );
        })}
        <button
          className="kj-spot-arrow l"
          aria-label="Previous starter"
          onClick={() => turn(-1)}
        >
          <PixelArrow dir="l" />
        </button>
        <button
          className="kj-spot-arrow r"
          aria-label="Next starter"
          onClick={() => turn(1)}
        >
          <PixelArrow dir="r" />
        </button>
        <div className="kj-spot-name disp" aria-live="polite">
          {sp.name}
        </div>
        <div className="kj-spot-dots" aria-hidden="true">
          {STARTERS.map((x, i) => (
            <i key={x.id} className={i === sel ? "on" : ""} />
          ))}
        </div>
      </div>
      <div className="kj-starter-info">
        <div className="kj-starter-row">
          <span className="kj-types">
            {sp.types.map((t) => (
              <TypeChip key={t} type={t} />
            ))}
          </span>
        </div>
        {ask ? (
          <div className="kj-textbox kj-starter-ask" role="status">
            So you want {sp.name}, the {sp.types.join(" and ").toLowerCase()}{" "}
            kaiju?
          </div>
        ) : (
          <p className="kj-starter-intro">{sp.intro}</p>
        )}
      </div>
      {ask ? (
        <div className="kj-starter-yn">
          <button className="btn big" onClick={pick}>
            Yes
          </button>
          <button className="btn big ghost" onClick={() => setAsk(false)}>
            No
          </button>
        </div>
      ) : (
        <button className="btn big" onClick={() => setAsk(true)}>
          Choose {sp.name}
        </button>
      )}
    </div>
  );
}
