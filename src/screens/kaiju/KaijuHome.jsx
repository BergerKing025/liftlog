import React, { useState } from "react";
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
import { X as XIcon } from "../../ui/icons.jsx";
import { KaijuStage, KaijuThumb, TypeChip, bannerCrop } from "./KaijuArt.jsx";
import { today } from "../../lib/format.js";

const STARTER_CROP = bannerCrop(
  STARTERS.flatMap((sp) => sp.forms.map((_, i) => formArt(sp, i, false))),
);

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

// First visit to the Kaiju tab: pick one of the three starters. The chosen one
// leads your team and grows with every workout.
export function StarterScreen({ S, update, notify }) {
  let [sel, setSel] = useState(STARTERS[0].id);
  let [ask, setAsk] = useState(false);
  let sp = STARTERS.find((x) => x.id === sel) || STARTERS[0];
  let pick = () => {
    update((s) => chooseStarter(s, sp.id, today(), ""));
    notify(`${sp.name} joined your team!`);
  };
  return (
    <div className="stack kj-page kj-starter">
      <div className="kj-head">
        <h1 className="disp kj-h1">Choose Your Starter</h1>
      </div>
      <p className="muted small kj-lead">
        Your starter leads your team and grows with every workout. Each one
        loves a different kind of training.
      </p>
      <div className="kj-starter-pick" role="radiogroup" aria-label="Starters">
        {STARTERS.map((x) => (
          <button
            key={x.id}
            role="radio"
            aria-checked={x.id === sel}
            className={"kj-starter-b" + (x.id === sel ? " on" : "")}
            onClick={() => {
              setSel(x.id);
              setAsk(false);
            }}
          >
            <span className="kj-starter-art">
              <KaijuThumb sp={formArt(x, 0)} box={56} />
            </span>
            <span className="kj-starter-n">{x.name}</span>
            <span className="kj-starter-t">{x.types.join(" · ")}</span>
          </button>
        ))}
      </div>
      <KaijuStage
        key={sp.id}
        sp={formArt(sp, 0)}
        crop={STARTER_CROP}
        className="kj-banner"
      />
      <div className="kj-starter-info">
        <div className="kj-trow">
          <span className="disp kj-starter-name">{sp.name}</span>
        </div>
        <div className="kj-types">
          {sp.types.map((t) => (
            <TypeChip key={t} type={t} />
          ))}
        </div>
        <p className="kj-starter-intro">{sp.intro}</p>
        <div className="kj-evo" aria-label="Evolution">
          {sp.forms.map((f, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <span className="kj-evo-arrow" aria-hidden="true">
                  ›
                </span>
              )}
              <div className={"kj-evo-step" + (i === 0 ? " cur" : "")}>
                <span className="kj-evo-box">
                  <KaijuThumb
                    sp={formArt(sp, i, false)}
                    box={56}
                    silhouette={i > 0}
                  />
                </span>
                <span className="kj-evo-l">
                  {i ? "Lv " + EVOLVE_AT[i - 1] : f}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
      {ask ? (
        <div className="kj-textbox kj-starter-ask">
          <p>
            So you want {sp.name}, the {sp.types.join(" and ").toLowerCase()}{" "}
            kaiju?
          </p>
          <div className="kj-starter-yn">
            <button className="btn" onClick={pick}>
              Yes
            </button>
            <button className="btn ghost" onClick={() => setAsk(false)}>
              No
            </button>
          </div>
        </div>
      ) : (
        <button className="btn big" onClick={() => setAsk(true)}>
          Choose {sp.name}
        </button>
      )}
    </div>
  );
}
