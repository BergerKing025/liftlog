import { DemoCtx } from "../../lib/demoCtx.js";
import { PixelIcon } from "../../components/PixelIcon.jsx";
import { FitText } from "../../components/FitText.jsx";
import { StarIcon } from "../../components/StarIcon.jsx";
import React, {
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
import { hrefFor, navigate } from "../../lib/router.js";
import { X as XIcon } from "../../ui/icons.jsx";
import { KaijuThumb, TypeChip, kaijuSrc, useKaijuFrame } from "./KaijuArt.jsx";
import { today } from "../../lib/format.js";
import { computeCoins } from "../../logic/coins.js";
import { CoinIcon } from "../../components/CoinIcon.jsx";

// The Kaiju tab: Team (who comes to workouts), Collection (every kaiju you
// own) and the Gymdex (every kaiju there is).
export const kaijuTeamHref = "#/kaiju";
export const kaijuCollectionHref = "#/kaiju/collection";
export const kaijuPickHref = "#/kaiju/pick";

// The red title bar every kaiju screen opens with (GBA style): an optional
// Back on the left, the title in the middle, buttons (menu, arrows) on the
// right. It is the same height on every page, whatever is in it.
export function GbaBar({ title, onBack, right, tab, noDemo, menu }) {
  const demo = useContext(DemoCtx);
  // On desktop the red header already names the tab, so a tab's own bar hides.
  if (tab && demo && demo.desk)
    return demo.demo ? <DemoBox demo={demo} /> : null;
  return (
    <React.Fragment>
      <div className={"gba-bar" + (onBack ? " has-back" : "")}>
        {onBack ? (
          <button className="gba-back" onClick={onBack} aria-label="Back">
            <PixelIcon name="back" px={3} />
          </button>
        ) : (
          <span />
        )}
        <h1 className="gba-title">
          <FitText oneLine={14} twoLineMax={15}>
            {title}
          </FitText>
        </h1>
        <span className="gba-barnum">
          {right}
          {menu && !(demo && demo.desk) && (
            <button
              className="gba-set"
              aria-label="Settings"
              onClick={() => navigate(hrefFor.settings())}
            >
              <PixelIcon name="menu" px={3} />
            </button>
          )}
        </span>
      </div>
      {!noDemo && demo && demo.demo && <DemoBox demo={demo} />}
    </React.Fragment>
  );
}

function DemoBox({ demo }) {
  return (
    <div className="gba-win gba-demo" role="status">
      <p>
        You're trying the demo. Sign in to start your own log.
        <span className="gba-demo-arrow"> ▼</span>
      </p>
      <button className="gba-btn gba-demo-btn" onClick={demo.signIn}>
        SIGN IN
      </button>
    </div>
  );
}

// Team, Collection and Gymdex, as pixel tabs under the title bar.
export function KaijuSwitch({ on }) {
  return (
    <div className="gba-tabs" role="group" aria-label="Show">
      {[
        ["team", "TEAM", kaijuTeamHref],
        ["collection", "COLLECTION", kaijuCollectionHref],
        ["gymdex", "GYMDEX", "#/gymdex"],
      ].map(([k, label, href]) => (
        <button
          key={k}
          className={"gba-tab" + (on === k ? " on" : "")}
          aria-pressed={on === k}
          onClick={() => navigate(href)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
const isDesk = (S) => S.settings.layout === "desktop";
const gbaClass = (S, extra = "") =>
  "kj-gba" + (isDesk(S) ? " desk" : "") + (extra ? " " + extra : "");

const open = (key) => navigate("#/kaiju/" + key);

// Browsing: the screen a kaiju page was opened from (Team, Collection, the
// Gymdex) remembers its list, in the order shown, so the page can step to the
// previous or next one with arrows (or the arrow keys).
const BROWSE_KEY = "liftlog-kj-browse";
export function setBrowse(hrefs) {
  try {
    sessionStorage.setItem(BROWSE_KEY, JSON.stringify(hrefs));
  } catch (e) {}
}
export const ownHref = (key) => "#/kaiju/" + key;
function readBrowse() {
  try {
    let list = JSON.parse(sessionStorage.getItem(BROWSE_KEY) || "[]");
    let n = list.length;
    let i = list.indexOf(window.location.hash);
    if (i < 0 || n < 2) return null;
    return { prev: list[(i - 1 + n) % n], next: list[(i + 1) % n] };
  } catch (e) {
    return null;
  }
}
// Prev/next buttons for a kaiju page, over the sides of its scene window.
export function BrowseArrows() {
  let b = readBrowse();
  useEffect(() => {
    if (!b) return;
    let onKey = (e) => {
      let t = e.target;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "ArrowLeft") navigate(b.prev, { replace: true });
      if (e.key === "ArrowRight") navigate(b.next, { replace: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [b && b.prev, b && b.next]);
  if (!b) return null;
  return (
    <>
      <button
        className="gba-arrow l"
        aria-label="Previous kaiju"
        onClick={() => navigate(b.prev, { replace: true })}
      >
        <PixelArrow dir="l" />
      </button>
      <button
        className="gba-arrow r"
        aria-label="Next kaiju"
        onClick={() => navigate(b.next, { replace: true })}
      >
        <PixelArrow dir="r" />
      </button>
    </>
  );
}

// A GBA-style EXP bar: a dark frame with a blue fill.
export function ExpBar({ into, need }) {
  return (
    <div className="gba-exp" aria-hidden="true">
      <span>EXP</span>
      <i>
        <b style={{ width: Math.min(100, (into / need) * 100) + "%" }} />
      </i>
    </div>
  );
}

function TeamCard({ S, id, update, notify, list }) {
  let k = S.kaiju;
  let [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    let t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  let sp = speciesOf(k, id);
  let o = k.owned[id];
  let li = levelInfo(o.xp);
  let stage = stageFor(sp, o.xp);
  return (
    <div className={"gba-win kj-teamcard" + (armed ? " armed" : "")}>
      <button
        className="kj-teamopen"
        aria-label={"Open " + displayName(sp, o)}
        onClick={() => {
          setBrowse(list);
          open(id);
        }}
      >
        <div className="kj-tthumb">
          <KaijuThumb sp={formArt(sp, stage)} />
        </div>
        <div className="kj-tbody">
          <div className="kj-trow">
            <span className="kj-tname">{displayName(sp, o).toUpperCase()}</span>
            <span className="kj-tlv">Lv{li.lv}</span>
          </div>
          <div className="kj-types">
            {sp.types.map((t) => (
              <TypeChip key={t} type={t} />
            ))}
          </div>
          <ExpBar into={li.into} need={li.need} />
          {armed ? (
            <div className="kj-tsub warn" role="status">
              Tap ✕ again to remove
            </div>
          ) : (
            <div className="kj-tsub">
              {li.need - li.into} EXP to Lv{li.lv + 1}
            </div>
          )}
        </div>
      </button>
      {k.team.length > 1 && (
        <button
          className={"kj-teamx" + (armed ? " armed" : "")}
          aria-label={
            armed
              ? "Tap again to take " + displayName(sp, o) + " off the team"
              : "Take " + displayName(sp, o) + " off the team"
          }
          onClick={() => {
            // First tap asks; a second tap within a few seconds removes.
            if (!armed) return setArmed(true);
            update((s) => removeFromTeam(s, id));
            notify(`${displayName(sp, o)} left your team.`);
          }}
          onBlur={() => setArmed(false)}
        >
          ✕
        </button>
      )}
    </div>
  );
}

// Locks page scrolling while everything fits above the tab bar, so a screen
// that fits doesn't drift or bounce (iPhones can scroll a page a little
// even when it fits).
function useFitLock(ref, deps) {
  useLayoutEffect(() => {
    let html = document.documentElement;
    let prev = [html.style.overflow, document.body.style.overflow];
    let check = () => {
      let el = ref.current;
      if (!el) return;
      let nav = document.querySelector(".nav");
      let navTop = nav
        ? nav.getBoundingClientRect().top + 22
        : window.innerHeight;
      let bottom = el.getBoundingClientRect().bottom + window.scrollY;
      let fits = bottom + 16 <= navTop;
      html.style.overflow = fits ? "hidden" : prev[0];
      document.body.style.overflow = fits ? "hidden" : prev[1];
      if (fits) window.scrollTo(0, 0);
    };
    check();
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("resize", check);
      html.style.overflow = prev[0];
      document.body.style.overflow = prev[1];
    };
  }, deps);
}

// Your coin balance, as a pixel window.
export function Wallet({ S }) {
  let c = useMemo(() => computeCoins(S), [S.log, S.achSeen, S.coinsSpent]);
  return (
    <div
      className="gba-win kj-wallet"
      aria-label={`${c.balance} coins`}
      title={`${c.setCoins} from sets, ${c.achCoins} from achievements, ${c.medalCoins} from medals`}
    >
      <CoinIcon size={18} />
      <span className="kj-wallet-n">{c.balance.toLocaleString()}</span>
      <span className="kj-wallet-l">COINS</span>
    </div>
  );
}

export function TeamScreen({ S, update, notify }) {
  let k = S.kaiju;
  let team = k.team.filter((t) => k.owned[t]);
  let ref = useRef(null);
  useFitLock(ref, [team.length, S.settings.layout]);
  return (
    <div className={gbaClass(S)} ref={ref}>
      <GbaBar title="TEAM" menu />
      <KaijuSwitch on="team" />
      <div className="gba-win gba-text gba-lead">
        <p>
          Your team comes to every workout and earns EXP. Sets that work a
          kaiju's muscles earn it bonus EXP.
        </p>
      </div>
      <div className="kj-teamlist">
        {team.map((id) => (
          <TeamCard
            key={id}
            S={S}
            id={id}
            update={update}
            notify={notify}
            list={team.map(ownHref)}
          />
        ))}
        {Array.from({ length: TEAM_SIZE - team.length }, (_, i) => (
          <button
            key={"open" + i}
            className="gba-win kj-openbtn"
            onClick={() => navigate(kaijuPickHref)}
          >
            <span className="kj-open-plus" aria-hidden="true">
              +
            </span>
            <span>
              <b>OPEN SLOT</b>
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
    <div className={gbaClass(S)}>
      <GbaBar
        title={pick ? "PICK A KAIJU" : "COLLECTION"}
        onBack={pick ? () => navigate(kaijuTeamHref, { replace: true }) : null}
        menu={!pick}
      />
      {!pick && <KaijuSwitch on="collection" />}
      {pick && (
        <div className="gba-win gba-text gba-lead">
          <p>
            {full
              ? "Your team is full. Take someone off it first."
              : "Tap a kaiju to add it to your team."}
          </p>
        </div>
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
              onClick={() => {
                if (pick) return choose(id);
                setBrowse(ids.map(ownHref));
                open(id);
              }}
            >
              <span className="kj-num">{fmtDex(dexNum(sp.id, stage))}</span>
              {onTeam && <span className="kj-teamtag">TEAM</span>}
              {o.fav && (
                <span className="kj-favtag" aria-label="Favorite">
                  <StarIcon size={14} />
                </span>
              )}
              <span className="kj-tile-art">
                <KaijuThumb sp={formArt(sp, stage)} />
              </span>
              <span
                className={"kj-tile-name" + (name.length > 10 ? " long" : "")}
              >
                {name}
              </span>
              <span className="kj-tile-lv">Lv{levelInfo(o.xp).lv}</span>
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

// A starter's sprite at 4x, playing its idle animation if it has one.
function StarterSprite({ a, front }) {
  let [frame, poke] = useKaijuFrame(a);
  let box = a.anim && a.anim.box;
  let click = front && poke ? poke : undefined;
  let shadow = <PixelShadow sp={a} k={4} frame={frame} />;
  // A frame that reaches past the trimmed box (a stretch) is drawn from the
  // full 64 px file, placed so the box lines up and the rest overflows.
  if (box)
    return (
      <>
        {shadow}
        <span
          className="kj-spr"
          onClick={click}
          style={{ width: box[2] * 4, height: a.th * 4 }}
        >
          <img
            className="kj-px"
            src={kaijuSrc(frame + ".png")}
            alt=""
            style={{
              left: -box[0] * 4,
              top: -box[1] * 4,
              width: 256,
              height: 256,
            }}
          />
        </span>
      </>
    );
  return (
    <>
      {shadow}
      <img
        className="kj-px"
        onClick={click}
        src={kaijuSrc(frame + "-t.png")}
        alt=""
        height={a.th * 4}
        style={{ width: "auto" }}
      />
    </>
  );
}

// The same pixel shadow the Gymdex stage draws (body ellipse plus any
// `contacts` under fists or feet), at k times size. Drawn in the sprite's
// canvas pixels, with the button's centre as canvas x 32 and the bottom row of
// the feet (`foot`) as row 0.
function PixelShadow({ sp, k, frame }) {
  // Same width rule as the Gymdex stage (a form may set its own `shadow`, an
  // animation frame its own width).
  let w =
    (sp.anim && sp.anim.shadows && sp.anim.shadows[frame]) ||
    (sp.shadow > 0 ? sp.shadow : sp.art ? Math.round(sp.tw * 0.78) : 24);
  w += w % 2;
  let h = sp.shadowH || 5;
  let foot = sp.foot || 60;
  let px = [];
  let ellipse = (x, y, ew, eh) => {
    x = Math.round(x);
    y = Math.round(y);
    for (let r = 0; r < eh; r++) {
      let t = (r + 0.5 - eh / 2) / (eh / 2);
      let half = Math.round((ew / 2) * Math.sqrt(1 - t * t));
      if (half > 0) px.push({ x: x + ew / 2 - half, y: y + r, w: half * 2 });
    }
  };
  if (sp.shadow !== 0)
    ellipse(
      32 - w / 2 + 1,
      -3 - Math.floor((h - 5) / 2) - (sp.shadowLift || 0),
      w,
      h,
    );
  if (sp.art && sp.contacts)
    for (let [cx, cw, yb, ch = 6] of (sp.anim &&
      sp.anim.contactsBy &&
      sp.anim.contactsBy[frame]) ||
      sp.contacts) {
      cw += cw % 2;
      ellipse(cx - cw / 2 + 0.5, yb + 2 - ch - foot, cw, ch);
    }
  if (!px.length) return null;
  let x0 = Math.min(...px.map((q) => q.x));
  let x1 = Math.max(...px.map((q) => q.x + q.w));
  let y0 = Math.min(...px.map((q) => q.y));
  let y1 = Math.max(...px.map((q) => q.y));
  return (
    <svg
      className="kj-spot-sh"
      viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0 + 1}`}
      width={(x1 - x0) * k}
      height={(y1 - y0 + 1) * k}
      style={{
        bottom: -y1 * k,
        left: `calc(50% + ${(x0 - 32) * k}px)`,
        transform: "none",
      }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {px.map((q, n) => (
        <rect key={n} x={q.x} y={q.y} width={q.w} height={1.02} />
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
    <div className={gbaClass(S, "kj-starter")} ref={ref}>
      <GbaBar title="CHOOSE A STARTER" />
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
              {a.art ? (
                <StarterSprite a={a} front={pos === 0} />
              ) : (
                <>
                  <PixelShadow sp={a} k={4} />
                  <KaijuThumb sp={a} box={72} />
                </>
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
        <div className="kj-spot-name" aria-live="polite">
          {sp.name.toUpperCase()}
        </div>
        <div className="kj-spot-dots" aria-hidden="true">
          {STARTERS.map((x, i) => (
            <i key={x.id} className={i === sel ? "on" : ""} />
          ))}
        </div>
      </div>
      <div className="gba-win gba-text kj-starter-text">
        <div className="kj-starter-row">
          <span className="kj-types">
            {sp.types.map((t) => (
              <TypeChip key={t} type={t} />
            ))}
          </span>
        </div>
        {ask ? (
          <p role="status">
            So you want {sp.name.toUpperCase()}, the{" "}
            {sp.types.join(" and ").toLowerCase()} kaiju?
          </p>
        ) : (
          <p>{sp.intro}</p>
        )}
      </div>
      {ask ? (
        <div className="kj-starter-yn">
          <button className="gba-btn" onClick={pick}>
            <span>▶ YES</span>
          </button>
          <button className="gba-btn alt" onClick={() => setAsk(false)}>
            <span>▶ NO</span>
          </button>
        </div>
      ) : (
        <button className="gba-btn" onClick={() => setAsk(true)}>
          <span>▶ CHOOSE {sp.name.toUpperCase()}</span>
        </button>
      )}
    </div>
  );
}
