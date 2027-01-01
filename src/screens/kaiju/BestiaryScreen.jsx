import React, { useState } from "react";
import {
  BETA_REVEAL,
  DEX,
  EVOLVE_AT,
  KAIJU,
  KAIJU_TYPES,
  TYPE_COLORS,
  dexNum,
  RENAMED_KINDS,
  fmtDex,
  formArt,
  formBySlug,
  formSlug,
  kaijuById,
} from "../../data/kaiju.js";
import { formatShortDate, fmtThousands, today } from "../../lib/format.js";
import { StarIcon } from "../../components/StarIcon.jsx";
import { GbaPopup } from "../../components/GbaPopup.jsx";
import { navigate } from "../../lib/router.js";
import {
  TEAM_SIZE,
  addToTeam,
  copiesOf,
  displayName,
  formName,
  kaijuStats,
  levelInfo,
  removeFromTeam,
  renamedKey,
  setNickname,
  toggleFavorite,
  releaseKaiju,
  releaseBlock,
  feedToken,
  tokensFor,
  dexStage,
  XP_TOKEN,
  speciesOf,
  stageFor,
} from "../../logic/kaiju.js";
import { ChevronLeft, Lock, Pencil } from "../../ui/icons.jsx";
import { KaijuStage, KaijuThumb, TypeChip, bannerCrop } from "./KaijuArt.jsx";
import {
  BrowseArrows,
  ExpBar,
  GbaBar,
  KaijuSwitch,
  kaijuTeamHref,
  setBrowse,
} from "./KaijuHome.jsx";

// Every banner uses the same crop, so the scene never changes size.
const BANNER_CROP = bannerCrop(
  KAIJU.flatMap((sp) => sp.forms.map((_, i) => formArt(sp, i, false))),
);

// One of your kaiju: "#/kaiju/<key>".
export const kaijuHref = (key) => "#/kaiju/" + key;
// A form's Gymdex page (general facts, not your copy): "#/gymdex/strugoo".
export const previewHref = (spId, stage) =>
  "#/gymdex/" + formSlug(kaijuById(spId), stage);

// Back to wherever the kaiju pages were opened from (Team, Collection, the
// Gymdex or Me); straight to the team if opened directly. Moving between kaiju
// pages (an evolution, a copy) replaces the page instead of stacking, so Back
// never walks through them one by one.
function goBack() {
  if (window.history.length > 1) window.history.back();
  else navigate(kaijuTeamHref);
}

// Medals and Achievements share one switch.
export function MedalsSwitch({ on }) {
  return (
    <div className="seg viewseg" role="group" aria-label="Show">
      {[
        ["medals", "Medals", "#/medals"],
        ["achievements", "Achievements", "#/medals/achievements"],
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

// One Bestiary entry (one form of one kaiju). o is your highest-level copy;
// n is how many copies you have.
function Tile({ e, o, okey, n, onTeam, desk, browse }) {
  let g = desk ? 172 : 96;
  let { sp, stage, name, num } = e;
  let cur = o ? stageFor(sp, o.xp) : -1;
  if ((!o || cur < stage) && BETA_REVEAL)
    return (
      <a
        className="kj-tile big"
        href={previewHref(sp.id, stage)}
        onClick={(ev) => {
          ev.preventDefault();
          setBrowse(browse);
          setBrowse(browse);
          navigate(previewHref(sp.id, stage));
        }}
      >
        <span className="kj-num">{fmtDex(num)}</span>
        <span className="kj-tile-art">
          <KaijuThumb sp={formArt(sp, stage, false)} grow={g} />
        </span>
        <span className={"kj-tile-name" + (name.length > 10 ? " long" : "")}>
          {name}
        </span>
        <span className="kj-stripe" aria-hidden="true">
          {sp.types.map((t) => (
            <i key={t} style={{ background: TYPE_COLORS[t] }} />
          ))}
        </span>
      </a>
    );
  if (!o || cur < stage)
    return (
      <div className="kj-tile big unknown">
        <span className="kj-num">{fmtDex(num)}</span>
        <span className="kj-tile-art" aria-hidden="true">
          <KaijuThumb sp={formArt(sp, stage, false)} silhouette grow={g} />
        </span>
        <span className="kj-tile-name">???</span>
        {sp.unlock ? (
          <span className="kj-lock">
            <Lock size={12} aria-hidden="true" /> {sp.unlock.label}
          </span>
        ) : (
          <span className="kj-types center">
            {sp.types.map((t) => (
              <TypeChip key={t} type={t} small />
            ))}
          </span>
        )}
      </div>
    );
  let isCur = cur === stage;
  return (
    <a
      className="kj-tile big"
      href={previewHref(sp.id, stage)}
      onClick={(ev) => {
        ev.preventDefault();
        setBrowse(browse);
        navigate(previewHref(sp.id, stage));
      }}
    >
      <span className="kj-num">{fmtDex(num)}</span>
      <span className="kj-tile-art">
        <KaijuThumb sp={formArt(sp, stage)} grow={g} />
      </span>
      <span
        className={
          "kj-tile-name" +
          ((isCur ? displayName(sp, o) : name).length > 10 ? " long" : "")
        }
      >
        {isCur ? displayName(sp, o) : name}
      </span>
      <span className="kj-stripe" aria-hidden="true">
        {sp.types.map((t) => (
          <i key={t} style={{ background: TYPE_COLORS[t] }} />
        ))}
      </span>
    </a>
  );
}

function List({ S, desk }) {
  let k = S.kaiju;
  let [f, setF] = useState("all");
  let best = (e) => copiesOf(k, e.sp.id)[0];
  let has = (e) => dexStage(k, e.sp) >= e.stage;
  let found = DEX.filter(has).length;
  let types = KAIJU_TYPES.filter((t) =>
    KAIJU.some((sp) => sp.types.includes(t)),
  );
  let shown = DEX.filter((e) =>
    f === "all"
      ? true
      : f === "team"
        ? k.team.some(
            (t) =>
              k.owned[t] &&
              speciesOf(k, t) === e.sp &&
              stageFor(e.sp, k.owned[t].xp) === e.stage,
          )
        : e.sp.types.includes(f),
  );
  return (
    <div className={"kj-gba" + (desk ? " desk" : "")}>
      <GbaBar title="GYMDEX" right={found + "/" + DEX.length} menu />
      <KaijuSwitch on="gymdex" />
      <div className="gba-win gba-found">
        <span>FOUND</span>
        <i aria-hidden="true">
          <b style={{ width: (found / DEX.length) * 100 + "%" }} />
        </i>
        <span>
          {found}/{DEX.length}
        </span>
      </div>
      <div className="kj-filters" role="group" aria-label="Filter">
        {[["all", "All"], ...types.map((t) => [t, t])].map(([id, label]) => (
          <button
            key={id}
            className={"kj-filter" + (f === id ? " on" : "")}
            aria-pressed={f === id}
            onClick={() => setF(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="kj-grid">
        {shown.map((e, _i, all) => {
          let browse = all
            .filter((x) => BETA_REVEAL || has(x))
            .map((x) => previewHref(x.sp.id, x.stage));
          let copies = copiesOf(k, e.sp.id);
          // Copies at this form (a team member first), else the best copy.
          let here = copies
            .filter((c) => stageFor(e.sp, k.owned[c].xp) === e.stage)
            .sort((a, b) => k.team.includes(b) - k.team.includes(a));
          let okey = here[0] || copies[0];
          return (
            <Tile
              key={e.num}
              e={e}
              o={okey && k.owned[okey]}
              okey={okey}
              n={here.length}
              onTeam={here.some((c) => k.team.includes(c))}
              desk={desk}
              browse={browse}
            />
          );
        })}
      </div>
    </div>
  );
}

// How far a kind has got in your collection: the highest form of any copy
// (-1 if you've never met one).
function bestStage(k, sp) {
  return dexStage(k, sp);
}

// The collection filtered to one form: "#/kaiju/collection/strugoo".
export const collectionHref = (spId, stage) =>
  "#/kaiju/collection/" + formSlug(kaijuById(spId), stage);

// Rarity as a pixel symbol: circle (common), square (uncommon), star (rare).
const RARITY_PX = {
  common: [
    "..###..",
    ".#####.",
    "#######",
    "#######",
    "#######",
    ".#####.",
    "..###..",
  ],
  uncommon: [
    ".......",
    ".#####.",
    ".#####.",
    ".#####.",
    ".#####.",
    ".#####.",
    ".......",
  ],
  rare: [
    "...#...",
    "..###..",
    "#######",
    ".#####.",
    "..###..",
    ".##.##.",
    ".#...#.",
  ],
};
export function RaritySymbol({ r, size = 3 }) {
  let rows = RARITY_PX[r] || RARITY_PX.common;
  let d = "";
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === "#") d += `M${x} ${y}h1v1h-1z`;
    }),
  );
  return (
    <svg
      className={"kj-rsym " + r}
      viewBox="0 0 7 7"
      width={7 * size}
      height={7 * size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
function Rarity({ r }) {
  return (
    <span className="kj-rare" title="Rarity">
      <RaritySymbol r={r} />
      {r[0].toUpperCase() + r.slice(1)}
    </span>
  );
}

// An evolution line in a window: in the Gymdex each form opens its page; on
// your own kaiju's page it's just pictures. `upTo`
// (your copy's stage) hides later forms unless BETA_REVEAL; otherwise forms
// you haven't reached show as silhouettes.
function GbaEvo({ k, sp, stage, desk, upTo }) {
  return (
    <div className="gba-win gba-evowin">
      <div className="gba-label">EVOLUTION</div>
      <div className="gba-evo">
        {sp.forms.map((fname, i) => {
          let reached = upTo != null ? i <= upTo : bestStage(k, sp) >= i;
          let see = reached || BETA_REVEAL;
          let box = (
            <KaijuThumb
              sp={formArt(sp, i, upTo != null && i <= upTo)}
              box={desk ? 128 : 64}
              silhouette={!see}
            />
          );
          return (
            <React.Fragment key={i}>
              {i > 0 && (
                <span className="gba-evo-lv">Lv{EVOLVE_AT[i - 1]}</span>
              )}
              {upTo != null && !see ? (
                <span className="gba-evo-step">
                  <span className="gba-evo-box">
                    <span className="gba-q">?</span>
                  </span>
                  <span className="gba-evo-name">???</span>
                </span>
              ) : (
                React.createElement(
                  // In your collection the row is just pictures; in the
                  // Gymdex each form opens its page.
                  upTo != null ? "span" : "a",
                  {
                    className: "gba-evo-step" + (i === stage ? " cur" : ""),
                    ...(upTo != null
                      ? { "aria-current": i === stage ? "true" : undefined }
                      : {
                          href: previewHref(sp.id, i),
                          "aria-label":
                            (see ? fname : "Unknown form") + " in the Gymdex",
                          "aria-current": i === stage ? "page" : undefined,
                          onClick: (ev) => {
                            ev.preventDefault();
                            navigate(previewHref(sp.id, i), { replace: true });
                          },
                        }),
                  },
                  <span className="gba-evo-box">{box}</span>,
                  <span className="gba-evo-name">
                    {see ? fname.toUpperCase() : "???"}
                  </span>,
                )
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

// One form's Gymdex page: general facts about it, the same for everyone.
function DexPage({ S, sp, stage, desk }) {
  let k = S.kaiju;
  let found = bestStage(k, sp) >= stage;
  let known = found || BETA_REVEAL;
  let name = known ? sp.forms[stage] || sp.name : "???";
  let text = (sp.dex || [])[stage];
  // Your copies at this form; the button opens the collection filtered to it.
  let here = copiesOf(k, sp.id).filter(
    (c) => stageFor(sp, k.owned[c].xp) === stage,
  ).length;
  let rarity = sp.unlock ? "rare" : sp.rarity;
  let num = String(dexNum(sp.id, stage)).padStart(3, "0");
  // A GBA-style summary screen: pixel windows on a striped field.
  return (
    <div className={"kj-gba" + (desk ? " desk" : "")}>
      <GbaBar title="GYMDEX" onBack={goBack} right={num} />
      <div className="gba-grid">
        <div className="gba-win gba-stagewin">
          <KaijuStage
            plain
            sp={formArt(sp, stage, false)}
            className={known ? "" : "kj-banner-sil"}
          />
          <BrowseArrows />
        </div>
        <div className="gba-info">
          <div className="gba-win gba-plate">
            <div className="gba-namerow">
              <h2 className="gba-name">{name.toUpperCase()}</h2>
              <span className="gba-num">No.{num}</span>
            </div>
            <div className="gba-namerow">
              <div className="kj-types">
                {sp.types.map((t) => (
                  <TypeChip key={t} type={t} />
                ))}
              </div>
              <span className="gba-rarity">
                <RaritySymbol r={rarity} size={2} />
                {rarity.toUpperCase()}
              </span>
            </div>
          </div>
          {sp.forms.length > 1 && (
            <GbaEvo k={k} sp={sp} stage={stage} desk={desk} />
          )}
          <div className="gba-win gba-text">
            <p>
              {known
                ? text || "No field notes on this one yet."
                : "You haven't met this kaiju yet."}
            </p>
          </div>
          <button
            className="gba-btn"
            disabled={!here}
            onClick={() => navigate(collectionHref(sp.id, stage))}
          >
            <span>▶ COLLECTION</span>
            <span>×{here}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Detail({ S, id, update, notify, desk }) {
  let k = S.kaiju;
  let sp = speciesOf(k, id);
  let o = sp && k.owned[id];
  let [editing, setEditing] = useState(false);
  let [nick, setNick] = useState((o && o.nick) || "");
  let [swap, setSwap] = useState(false);
  let [asking, setAsking] = useState(false);
  if (!sp || !o)
    return (
      <div className="stack kj-page">
        <button className="kj-back" onClick={goBack}>
          <ChevronLeft size={18} aria-hidden="true" /> Back
        </button>
        <p className="muted">You haven't met this kaiju yet.</p>
      </div>
    );
  let onTeam = k.team.includes(id);
  let li = levelInfo(o.xp);
  let st = kaijuStats(S, id);
  let stage = stageFor(sp, o.xp);
  let saveNick = (e) => {
    e.preventDefault();
    update((s) => setNickname(s, id, nick));
    setEditing(false);
    notify(nick.trim() ? "Nickname saved." : "Nickname cleared.");
  };
  let rarity = sp.unlock ? "rare" : sp.rarity;
  let copies = copiesOf(k, sp.id);
  let num = String(dexNum(sp.id, stage)).padStart(3, "0");
  return (
    <div className={"kj-gba" + (desk ? " desk" : "")}>
      <GbaBar title="KAIJU" onBack={goBack} right={"Lv" + li.lv} />
      <div className="gba-grid">
        <div className="gba-win gba-stagewin">
          <KaijuStage plain sp={formArt(sp, stage)}>
            {onTeam && <span className="gba-teamtag">ON TEAM</span>}
          </KaijuStage>
          <BrowseArrows />
        </div>
        <div className="gba-info">
          <div className="gba-win gba-plate">
            {editing ? (
              <form className="gba-rename" onSubmit={saveNick}>
                <label className="gba-label" htmlFor="kj-nick">
                  NICKNAME
                </label>
                <input
                  id="kj-nick"
                  className="gba-input"
                  value={nick}
                  maxLength={24}
                  autoFocus
                  placeholder={formName(sp, o.xp)}
                  onChange={(e) => setNick(e.target.value)}
                />
                <div className="gba-row">
                  <button className="gba-sbtn" type="submit">
                    SAVE
                  </button>
                  <button
                    className="gba-sbtn alt"
                    type="button"
                    onClick={() => {
                      setNick(o.nick || "");
                      setEditing(false);
                    }}
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="gba-namerow">
                  <h2 className="gba-name">
                    {displayName(sp, o).toUpperCase()}
                  </h2>
                  <span className="gba-namebtns">
                    <button
                      className={"gba-fav" + (o.fav ? " on" : "")}
                      aria-pressed={!!o.fav}
                      aria-label={o.fav ? "Remove from favorites" : "Favorite"}
                      onClick={() => {
                        update((s) => toggleFavorite(s, id));
                        notify(
                          o.fav
                            ? `${displayName(sp, o)} is no longer a favorite.`
                            : `${displayName(sp, o)} is a favorite. Favorites can't be released.`,
                        );
                      }}
                    >
                      <StarIcon size={18} />
                    </button>
                    <button
                      className="gba-sbtn alt"
                      onClick={() => setEditing(true)}
                    >
                      RENAME
                    </button>
                  </span>
                </div>
                <div className="gba-namerow">
                  <div className="kj-types">
                    {sp.types.map((t) => (
                      <TypeChip key={t} type={t} />
                    ))}
                  </div>
                  <span className="gba-rarity">
                    <RaritySymbol r={rarity} size={2} />
                    {o.nick ? formName(sp, o.xp).toUpperCase() + " · " : ""}
                    No.{num}
                  </span>
                </div>
                <div className="gba-lvrow">
                  <b className="gba-lv">Lv{li.lv}</b>
                  <ExpBar into={li.into} need={li.need} />
                  <span className="gba-num">
                    {fmtThousands(li.into)}/{fmtThousands(li.need)}
                  </span>
                </div>
              </>
            )}
          </div>
          {sp.forms.length > 1 && (
            <GbaEvo k={k} sp={sp} stage={stage} desk={desk} upTo={stage} />
          )}
          <div className="gba-win gba-stats">
            <div>
              <span>WORKOUTS</span>
              <b>{st.workouts}</b>
            </div>
            <div>
              <span>TOTAL EXP</span>
              <b>{fmtThousands(st.xp)}</b>
            </div>
            <div>
              <span>MET</span>
              <b>{st.met ? formatShortDate(st.met) : "—"}</b>
            </div>
            <div>
              <span>FAVORITE LIFT</span>
              <b>{st.fav || "—"}</b>
            </div>
          </div>
          {copies.length > 1 && (
            <div className="gba-win gba-copies">
              <div className="gba-label">
                YOUR {sp.name.toUpperCase()} ({copies.length})
              </div>
              {copies.map((c) => {
                let oc = k.owned[c];
                return (
                  <button
                    key={c}
                    className={"gba-copy" + (c === id ? " on" : "")}
                    aria-pressed={c === id}
                    onClick={() => navigate(kaijuHref(c), { replace: true })}
                  >
                    <span className="gba-copy-art">
                      <KaijuThumb
                        sp={formArt(sp, stageFor(sp, oc.xp))}
                        box={40}
                      />
                    </span>
                    <span className="gba-copy-name">
                      {c === id ? "▶ " : ""}
                      {displayName(sp, oc).toUpperCase()}
                    </span>
                    <span className="gba-num">
                      Lv{levelInfo(oc.xp).lv}
                      {k.team.includes(c) ? " · TEAM" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {swap && (
            <GbaPopup
              title="TEAM IS FULL. WHO SITS OUT?"
              onClose={() => setSwap(false)}
            >
              <div className="gba-copies gba-swap">
                {k.team.map((t) => {
                  let s2 = speciesOf(k, t);
                  return (
                    <button
                      key={t}
                      className="gba-copy"
                      onClick={() => {
                        update((s) => addToTeam(s, id, t));
                        setSwap(false);
                        notify(`${displayName(sp, o)} joined your team.`);
                      }}
                    >
                      <span className="gba-copy-art">
                        <KaijuThumb
                          sp={formArt(s2, stageFor(s2, k.owned[t].xp))}
                          box={40}
                        />
                      </span>
                      <span className="gba-copy-name">
                        {displayName(s2, k.owned[t]).toUpperCase()}
                      </span>
                    </button>
                  );
                })}
                <button className="gba-sbtn alt" onClick={() => setSwap(false)}>
                  CANCEL
                </button>
              </div>
            </GbaPopup>
          )}
          {onTeam ? (
            <button
              className="gba-btn"
              disabled={k.team.length <= 1}
              onClick={() => {
                update((s) => removeFromTeam(s, id));
                notify(`${displayName(sp, o)} left your team.`);
              }}
            >
              <span>
                {k.team.length <= 1
                  ? "YOUR ONLY TEAM MEMBER"
                  : "▶ TAKE OFF TEAM"}
              </span>
            </button>
          ) : (
            <button
              className="gba-btn"
              onClick={() => {
                if (k.team.length >= TEAM_SIZE) return setSwap(true);
                update((s) => addToTeam(s, id));
                notify(`${displayName(sp, o)} joined your team.`);
              }}
            >
              <span>▶ ADD TO TEAM</span>
            </button>
          )}
          {tokensFor(k, sp.id) > 0 && (
            <div className="gba-win gba-tokens">
              <div className="gba-label">
                {sp.name.toUpperCase()} XP TOKENS ×{tokensFor(k, sp.id)}
              </div>
              <button
                className="gba-btn"
                onClick={() => {
                  update((s) => feedToken(s, id));
                  notify(
                    `${displayName(sp, o)} ate an XP token: +${XP_TOKEN} EXP.`,
                  );
                }}
              >
                <span>▶ FEED TOKEN (+{XP_TOKEN} EXP)</span>
              </button>
            </div>
          )}
          {(() => {
            let block = releaseBlock(k, id);
            let why = {
              favorite: "FAVORITES CAN'T BE RELEASED",
              team: "TAKE OFF TEAM TO RELEASE",
              last: "YOUR LAST KAIJU",
            }[block];
            let btn = (
              <button
                className="gba-btn alt gba-releasebtn"
                disabled={!!block}
                onClick={() => setAsking(true)}
              >
                <span>{why || "▶ RELEASE"}</span>
              </button>
            );
            if (asking && !block)
              return (
                <React.Fragment>
                  {btn}
                  <GbaPopup label="Release" onClose={() => setAsking(false)}>
                    <div className="gba-release">
                      <p>
                        Release {displayName(sp, o)}? This can't be undone.
                        You'll get 1 {sp.name} XP token to feed another{" "}
                        {sp.name} (+
                        {XP_TOKEN} EXP).
                      </p>
                      <div className="gba-row gba-confirm">
                        <button
                          className="gba-sbtn alt"
                          onClick={() => setAsking(false)}
                        >
                          NO
                        </button>
                        <button
                          className="gba-sbtn danger"
                          onClick={() => {
                            let name = displayName(sp, o);
                            setAsking(false);
                            update((s) => releaseKaiju(s, id, today()));
                            notify(
                              `You released ${name}. +1 ${sp.name} XP token.`,
                            );
                            goBack();
                          }}
                        >
                          YES, RELEASE
                        </button>
                      </div>
                    </div>
                  </GbaPopup>
                </React.Fragment>
              );
            return btn;
          })()}
        </div>
      </div>
    </div>
  );
}

// #/gymdex/<form> is a Gymdex page; #/kaiju/<key> (`mine`) is one of yours.
// Old links (#/bestiary/<key>, "<id>@<stage>", renamed ids) still land.
export function BestiaryScreen({ S, id, mine, update, notify }) {
  let desk = S.settings.layout === "desktop";
  if (!S.kaiju) return null;
  let owned = (key) =>
    !!key && (S.kaiju.owned[key] || S.kaiju.owned[renamedKey(key)]);
  let detail = (key) => (
    <Detail
      key={key}
      S={S}
      id={S.kaiju.owned[key] ? key : renamedKey(key)}
      update={update}
      notify={notify}
      desk={desk}
    />
  );
  if (mine) return detail(mine);
  if (!id) return <List S={S} desk={desk} />;
  let f = formBySlug(id);
  if (!f && id.includes("@")) {
    let [spId, st] = id.split("@");
    let sp = kaijuById(RENAMED_KINDS[spId] || spId);
    if (sp)
      f = {
        sp,
        stage: Math.max(0, Math.min(Number(st) || 0, sp.forms.length - 1)),
      };
  }
  if (f)
    return <DexPage key={id} S={S} sp={f.sp} stage={f.stage} desk={desk} />;
  if (owned(id)) return detail(id);
  return <List S={S} desk={desk} />;
}
