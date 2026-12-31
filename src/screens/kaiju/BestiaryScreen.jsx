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
import { formatShortDate, fmtThousands } from "../../lib/format.js";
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
  speciesOf,
  stageFor,
} from "../../logic/kaiju.js";
import { ChevronLeft, Lock, Pencil } from "../../ui/icons.jsx";
import { KaijuStage, KaijuThumb, TypeChip, bannerCrop } from "./KaijuArt.jsx";
import { KaijuSwitch, kaijuTeamHref } from "./KaijuHome.jsx";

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
function Tile({ e, o, okey, n, onTeam }) {
  let { sp, stage, name, num } = e;
  let cur = o ? stageFor(sp, o.xp) : -1;
  if ((!o || cur < stage) && BETA_REVEAL)
    return (
      <a
        className="kj-tile"
        href={previewHref(sp.id, stage)}
        onClick={(ev) => {
          ev.preventDefault();
          navigate(previewHref(sp.id, stage));
        }}
      >
        <span className="kj-num">{fmtDex(num)}</span>
        <span className="kj-tile-art">
          <KaijuThumb sp={formArt(sp, stage, false)} />
        </span>
        <span className={"kj-tile-name" + (name.length > 10 ? " long" : "")}>
          {name}
        </span>
        <span className="kj-tile-lv muted">Not met</span>
        <span className="kj-stripe" aria-hidden="true">
          {sp.types.map((t) => (
            <i key={t} style={{ background: TYPE_COLORS[t] }} />
          ))}
        </span>
      </a>
    );
  if (!o || cur < stage)
    return (
      <div className="kj-tile unknown">
        <span className="kj-num">{fmtDex(num)}</span>
        <span className="kj-tile-art" aria-hidden="true">
          <KaijuThumb sp={formArt(sp, stage, false)} silhouette />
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
      className="kj-tile"
      href={previewHref(sp.id, stage)}
      onClick={(ev) => {
        ev.preventDefault();
        navigate(previewHref(sp.id, stage));
      }}
    >
      <span className="kj-num">{fmtDex(num)}</span>
      <span className="kj-tile-art">
        <KaijuThumb sp={formArt(sp, stage)} />
      </span>
      <span
        className={
          "kj-tile-name" +
          ((isCur ? displayName(sp, o) : name).length > 10 ? " long" : "")
        }
      >
        {isCur ? displayName(sp, o) : name}
      </span>
      <span className="kj-tile-lv">
        {isCur ? (n > 1 ? "Owned ×" + n : "Owned") : "Evolved"}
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
  let has = (e) => {
    let key = best(e);
    return !!key && stageFor(e.sp, k.owned[key].xp) >= e.stage;
  };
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
    <div className="stack kj-page">
      <KaijuSwitch on="gymdex" />
      <div className="kj-head">
        <h1 className="disp kj-h1">Gymdex</h1>
        <span className="small muted">
          <b className="kj-ink">{found}</b> of {DEX.length} found
        </span>
      </div>
      <div className="kj-progress" aria-hidden="true">
        <i style={{ width: (found / DEX.length) * 100 + "%" }} />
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
        {shown.map((e) => {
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
  return Math.max(
    -1,
    ...copiesOf(k, sp.id).map((c) => stageFor(sp, k.owned[c].xp)),
  );
}

// One form's Gymdex page: general facts about it, the same for everyone.
function DexPage({ S, sp, stage, desk }) {
  let k = S.kaiju;
  let found = bestStage(k, sp) >= stage;
  let known = found || BETA_REVEAL;
  let name = known ? sp.forms[stage] || sp.name : "???";
  let mine = copiesOf(k, sp.id);
  let last = sp.forms.length - 1;
  let text = (sp.dex || [])[stage];
  let facts = [
    [
      "Found",
      stage
        ? "Evolve " + sp.forms[stage - 1]
        : sp.starter
          ? "Chosen at the start"
          : sp.unlock
            ? sp.unlock.label
            : "After workouts",
    ],
    [
      "Rarity",
      sp.starter ? "Starter" : sp.rarity[0].toUpperCase() + sp.rarity.slice(1),
    ],
    ["Bonus XP", sp.types.join(" & ") + " sets"],
    [
      "Evolves",
      stage < last
        ? "Lv " +
          EVOLVE_AT[stage] +
          " → " +
          (known ? sp.forms[stage + 1] : "???")
        : last
          ? "Final form"
          : "Doesn't evolve",
    ],
  ];
  // Your copies of this kind (under the scene on desktop).
  let collection = mine.length > 0 && (
    <div>
      <div className="kj-eyebrow">In your collection ({mine.length})</div>
      <div className="kj-copies">
        {mine.map((c) => {
          let oc = k.owned[c];
          return (
            <button
              key={c}
              className="kj-copy"
              onClick={() => navigate(kaijuHref(c), { replace: true })}
            >
              <span className="kj-copy-art">
                <KaijuThumb sp={formArt(sp, stageFor(sp, oc.xp))} box={40} />
              </span>
              <span className="kj-copy-name">{displayName(sp, oc)}</span>
              <span className="kj-copy-lv">
                Lv {levelInfo(oc.xp).lv}
                {k.team.includes(c) ? " · Team" : ""}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
  return (
    <div className={"stack kj-page kj-detail" + (desk ? " desk" : "")}>
      <button className="kj-back" onClick={goBack}>
        <ChevronLeft size={18} aria-hidden="true" /> Back
      </button>
      <div className="kj-detail-grid">
        <div className="kj-detail-art">
          <KaijuStage
            sp={formArt(sp, stage, false)}
            crop={BANNER_CROP}
            className={"kj-banner" + (known ? "" : " kj-banner-sil")}
          />
          {desk && collection}
        </div>
        <div className="kj-detail-info">
          <div className="kj-namerow">
            <div>
              <h1 className="disp kj-name">{name}</h1>
              <div className="small muted">
                Gymdex {fmtDex(dexNum(sp.id, stage))}
                {found ? "" : " · Not met yet"}
              </div>
            </div>
          </div>
          <div className="kj-types">
            {sp.types.map((t) => (
              <TypeChip key={t} type={t} />
            ))}
          </div>
          <p className="kj-dex-text">
            {known
              ? text || "No field notes on this one yet."
              : "You haven't met this kaiju yet."}
          </p>
          <div className="kj-facts">
            {facts.map(([l, v]) => (
              <div key={l}>
                <span>{l}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>
          {sp.forms.length > 1 && (
            <div>
              <div className="kj-eyebrow">Evolution</div>
              <div className="kj-evo">
                {sp.forms.map((fname, i) => {
                  let see = bestStage(k, sp) >= i || BETA_REVEAL;
                  return (
                    <React.Fragment key={i}>
                      {i > 0 && (
                        <span className="kj-evo-arrow" aria-hidden="true">
                          ›
                        </span>
                      )}
                      <div
                        className={"kj-evo-step" + (i === stage ? " cur" : "")}
                      >
                        <a
                          className="kj-evo-box"
                          href={previewHref(sp.id, i)}
                          aria-label={see ? fname : "Unknown form"}
                          aria-current={i === stage ? "page" : undefined}
                          onClick={(ev) => {
                            ev.preventDefault();
                            navigate(previewHref(sp.id, i), { replace: true });
                          }}
                        >
                          <KaijuThumb
                            sp={formArt(sp, i, false)}
                            box={desk ? 128 : 56}
                            silhouette={!see}
                          />
                        </a>
                        <span className="kj-evo-l">{see ? fname : "???"}</span>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
          {!desk && collection}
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
  return (
    <div className={"stack kj-page kj-detail" + (desk ? " desk" : "")}>
      <button className="kj-back" onClick={goBack}>
        <ChevronLeft size={18} aria-hidden="true" /> Back
      </button>
      <div className="kj-detail-grid">
        <div className="kj-detail-art">
          <KaijuStage
            sp={formArt(sp, stage)}
            crop={BANNER_CROP}
            className="kj-banner"
          >
            {onTeam && <span className="kj-teamtag big">ON TEAM</span>}
          </KaijuStage>
        </div>
        <div className="kj-detail-info">
          {editing ? (
            <form className="kj-rename" onSubmit={saveNick}>
              <label className="field grow">
                Nickname
                <input
                  className="inp"
                  value={nick}
                  maxLength={24}
                  autoFocus
                  placeholder={formName(sp, o.xp)}
                  onChange={(e) => setNick(e.target.value)}
                />
              </label>
              <div className="row">
                <button className="btn sm" type="submit">
                  Save
                </button>
                <button
                  className="btn sm ghost"
                  type="button"
                  onClick={() => {
                    setNick(o.nick || "");
                    setEditing(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="kj-namerow">
              <div>
                <h1 className="disp kj-name">{displayName(sp, o)}</h1>
                <div className="small muted">
                  {formName(sp, o.xp)} · {fmtDex(dexNum(sp.id, stage))}
                </div>
              </div>
              <button className="btn sm ghost" onClick={() => setEditing(true)}>
                <Pencil size={14} aria-hidden="true" /> Rename
              </button>
            </div>
          )}
          <div className="kj-types">
            {sp.types.map((t) => (
              <TypeChip key={t} type={t} />
            ))}
          </div>
          <div>
            <div className="kj-lvrow">
              <b>Lv {li.lv}</b>
              <span className="small muted">
                {fmtThousands(li.into)} / {fmtThousands(li.need)} XP to Lv{" "}
                {li.lv + 1}
              </span>
            </div>
            <div className="kj-bar">
              <i
                className="kj-bar-old"
                style={{ width: (li.into / li.need) * 100 + "%" }}
              />
            </div>
          </div>
          <div>
            <div className="kj-eyebrow">Evolution</div>
            <div className="kj-evo">
              {sp.forms.map((name, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <span className="kj-evo-arrow" aria-hidden="true">
                      ›
                    </span>
                  )}
                  <div className={"kj-evo-step" + (i === stage ? " cur" : "")}>
                    {i <= stage || BETA_REVEAL ? (
                      <a
                        className="kj-evo-box"
                        href={previewHref(sp.id, i)}
                        aria-label={name + " in the Gymdex"}
                        onClick={(ev) => {
                          ev.preventDefault();
                          navigate(previewHref(sp.id, i), { replace: true });
                        }}
                      >
                        <KaijuThumb
                          sp={formArt(sp, i, i <= stage)}
                          box={desk ? 128 : 56}
                        />
                      </a>
                    ) : (
                      <span className="kj-evo-box">
                        <span className="kj-q">?</span>
                      </span>
                    )}
                    <span className="kj-evo-l">
                      {i <= stage ? name : "Lv " + EVOLVE_AT[i - 1]}
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="kj-stats">
            <div>
              <span>Workouts together</span>
              <b>{st.workouts}</b>
            </div>
            <div>
              <span>Total XP</span>
              <b>{fmtThousands(st.xp)}</b>
            </div>
            <div>
              <span>Met</span>
              <b>
                {st.met ? formatShortDate(st.met) : "—"}
                {st.metDay ? " · " + st.metDay : ""}
              </b>
            </div>
            <div>
              <span>Favorite lift</span>
              <b>{st.fav || "—"}</b>
            </div>
          </div>
          {copiesOf(k, sp.id).length > 1 && (
            <div>
              <div className="kj-eyebrow">
                Your {sp.name} ({copiesOf(k, sp.id).length})
              </div>
              <div className="kj-copies">
                {copiesOf(k, sp.id).map((c) => {
                  let oc = k.owned[c];
                  return (
                    <button
                      key={c}
                      className={"kj-copy" + (c === id ? " on" : "")}
                      aria-pressed={c === id}
                      onClick={() => navigate(kaijuHref(c), { replace: true })}
                    >
                      <span className="kj-copy-art">
                        <KaijuThumb
                          sp={formArt(sp, stageFor(sp, oc.xp))}
                          box={40}
                        />
                      </span>
                      <span className="kj-copy-name">
                        {displayName(sp, oc)}
                      </span>
                      <span className="kj-copy-lv">
                        Lv {levelInfo(oc.xp).lv}
                        {k.team.includes(c) ? " · Team" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {swap ? (
            <div className="kj-swap light">
              <div className="kj-swap-h">Your team is full. Who sits out?</div>
              {k.team.map((t) => {
                let s2 = speciesOf(k, t);
                return (
                  <button
                    key={t}
                    className="kj-swap-b"
                    onClick={() => {
                      update((s) => addToTeam(s, id, t));
                      setSwap(false);
                      notify(`${displayName(sp, o)} joined your team.`);
                    }}
                  >
                    <span className="kj-swap-t">
                      <KaijuThumb
                        sp={formArt(s2, stageFor(s2, k.owned[t].xp))}
                        box={40}
                      />
                    </span>
                    {displayName(s2, k.owned[t])}
                  </button>
                );
              })}
              <button className="btn sm ghost" onClick={() => setSwap(false)}>
                Cancel
              </button>
            </div>
          ) : onTeam ? (
            <button
              className="btn big ghost"
              disabled={k.team.length <= 1}
              onClick={() => {
                update((s) => removeFromTeam(s, id));
                notify(`${displayName(sp, o)} left your team.`);
              }}
            >
              {k.team.length <= 1 ? "Your Only Team Member" : "Take Off Team"}
            </button>
          ) : (
            <button
              className="btn big"
              onClick={() => {
                if (k.team.length >= TEAM_SIZE) return setSwap(true);
                update((s) => addToTeam(s, id));
                notify(`${displayName(sp, o)} joined your team.`);
              }}
            >
              Add to Team
            </button>
          )}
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
