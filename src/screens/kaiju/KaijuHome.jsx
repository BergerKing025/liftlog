import React, { useLayoutEffect, useRef, useState } from "react";
import {
  EVOLVE_AT,
  TYPE_COLORS,
  formArt,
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
import { ChevronLeft, ChevronRight, X as XIcon } from "../../ui/icons.jsx";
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
        ["gymdex", "Gymdex", "#/bestiary"],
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

const open = (key) => navigate("#/bestiary/" + key);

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

export function CollectionScreen({ S, update, notify, pick }) {
  let k = S.kaiju;
  let [sort, setSort] = useState("level");
  let ids = Object.keys(k.owned).filter((id) => speciesOf(k, id));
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

// The same pixel-ellipse shadow the Gymdex stage draws (78% of the sprite's
// width, 5 rows, centred on its feet), at k times size.
function PixelShadow({ sp, k }) {
  let w = sp.art ? Math.round(sp.tw * 0.78) : 24;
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
        <div className="kj-spot-light" aria-hidden="true" />
        <div className="kj-spot-floor" aria-hidden="true" />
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
              <PixelShadow sp={a} k={3} />
              {a.art ? (
                <img
                  className="kj-px"
                  src={kaijuSrc(a.art + "-t.png")}
                  alt=""
                  height={a.th * 3}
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
          <ChevronLeft size={22} />
        </button>
        <button
          className="kj-spot-arrow r"
          aria-label="Next starter"
          onClick={() => turn(1)}
        >
          <ChevronRight size={22} />
        </button>
        <div className="kj-spot-dots" aria-hidden="true">
          {STARTERS.map((x, i) => (
            <i key={x.id} className={i === sel ? "on" : ""} />
          ))}
        </div>
      </div>
      <div className="kj-starter-info">
        <div className="kj-starter-row">
          <span className="disp kj-starter-name">{sp.name}</span>
          <span className="kj-types">
            {sp.types.map((t) => (
              <TypeChip key={t} type={t} small />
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
