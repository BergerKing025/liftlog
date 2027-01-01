import React, { useEffect, useState } from "react";
import { formArt, kaijuById } from "../../data/kaiju.js";
import {
  PLAN_BONUS,
  PR_BONUS,
  TEAM_SIZE,
  TYPE_BONUS,
  XP_PER_SET,
  addToTeam,
  displayName,
  formName,
  levelInfo,
  levelOf,
  setNickname,
  speciesOf,
  stageFor,
} from "../../logic/kaiju.js";
import { KaijuStage, KaijuThumb, TypeChip } from "./KaijuArt.jsx";
import { CoinIcon } from "../../components/CoinIcon.jsx";

// Plays after Finish Workout: the team's XP, then each kaiju met.

function XpBar({ before, after }) {
  let a = levelInfo(before);
  let b = levelInfo(after);
  // Start from where the bar was (or empty after a level up), fill to now.
  let from = b.lv > a.lv ? 0 : a.into / a.need;
  let to = b.into / b.need;
  let [go, setGo] = useState(false);
  useEffect(() => {
    let id = setTimeout(() => setGo(true), 250);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className="kj-bar" aria-hidden="true">
      <i className="kj-bar-old" style={{ width: from * 100 + "%" }} />
      <i
        className="kj-bar-new"
        style={{
          left: from * 100 + "%",
          width: (go ? Math.max(0, to - from) : 0) * 100 + "%",
        }}
      />
    </div>
  );
}

function TeamStep({ S, result, onNext }) {
  let owned = S.kaiju.owned;
  return (
    <div className="kj-recap-in">
      <div>
        <div className="kj-eyebrow" style={{ marginBottom: 2 }}>
          Workout complete
        </div>
        <h2 className="disp kj-h1">{result.day || "Workout"}</h2>
        <div className="small kj-stats-line">
          <span>
            <b>{result.sets}</b> {result.sets === 1 ? "set" : "sets"}
          </span>
          {result.pr && (
            <span>
              <b>{result.prs}</b> {result.prs === 1 ? "PR" : "PRs"}
            </span>
          )}
          {result.coins > 0 && (
            <span className="kj-coins">
              <CoinIcon size={13} />
              <b>+{result.coins}</b> coins
            </span>
          )}
        </div>
      </div>
      <div className="kj-eyebrow" style={{ margin: "6px 0 -4px" }}>
        Your team
      </div>
      {result.gains.map((g) => {
        let sp = speciesOf(S.kaiju, g.id);
        let o = owned[g.id];
        let lvA = levelOf(g.before);
        let lvB = levelOf(g.after);
        return (
          <div className="kj-tcard" key={g.id}>
            <div className="kj-tthumb">
              <KaijuThumb sp={formArt(sp, stageFor(sp, g.after))} />
            </div>
            <div className="kj-tbody">
              <div className="kj-trow">
                <span className="kj-tname">{displayName(sp, o)}</span>
                <span className="kj-tlv">
                  {lvB > lvA ? (
                    <React.Fragment>
                      Lv {lvA} → <b className="kj-up">{lvB}</b>
                    </React.Fragment>
                  ) : (
                    `Lv ${lvB}`
                  )}
                </span>
              </div>
              <div className="kj-types">
                {sp.types.map((t) => (
                  <TypeChip key={t} type={t} />
                ))}
              </div>
              <XpBar before={g.before} after={g.after} />
              <div className="kj-tsub">
                <b>+{g.after - g.before} XP</b>
                {g.bonus
                  ? ` · ${g.base} + ${g.bonus} type bonus`
                  : ` · no ${sp.types.join(" or ").toLowerCase()} sets`}
              </div>
              {g.evolved && (
                <div className="kj-evolved">
                  Evolved into {formName(sp, g.after)}!
                </div>
              )}
            </div>
          </div>
        );
      })}
      {result.gains.length < TEAM_SIZE && (
        <div className="kj-open">
          <span className="kj-open-plus" aria-hidden="true">
            +
          </span>
          <span>
            <b>Open slot</b>
            <br />
            Add one from your collection in the Kaiju tab.
          </span>
        </div>
      )}
      <div className="kj-break">
        <div>
          <span>
            {result.sets} {result.sets === 1 ? "set" : "sets"} × {XP_PER_SET}
          </span>
          <b>{result.setXp}</b>
        </div>
        {result.pr && (
          <div>
            <span>New personal best</span>
            <b>+{PR_BONUS}</b>
          </div>
        )}
        {result.plan && (
          <div>
            <span>Finished the plan</span>
            <b>+{PLAN_BONUS}</b>
          </div>
        )}
        <div className="kj-break-sum">
          <span>Every kaiju earns</span>
          <b>{result.base} XP</b>
        </div>
        <div className="kj-break-note">
          <span>Type bonus: each set on its muscles</span>
          <b>+{TYPE_BONUS}</b>
        </div>
        <div className="kj-break-note">
          <span>One-type kaiju: each set on its muscle</span>
          <b>+{TYPE_BONUS * 2}</b>
        </div>
      </div>
      <button className="btn big" onClick={onNext}>
        Continue
      </button>
    </div>
  );
}

function MeetStep({ S, meet, update, onNext }) {
  // meet.id is the new copy's key; meet.sp its kind (older results: the id).
  let key = meet.id;
  let sp = kaijuById(meet.sp || meet.id) || speciesOf(S.kaiju, key);
  let mine = S.kaiju.owned[key] || {};
  let team = S.kaiju.team;
  let [nick, setNick] = useState("");
  let [swap, setSwap] = useState(false);
  let fname = formName(sp, mine.xp || 0);
  let label = fname.toUpperCase();
  let save = () => {
    if (nick.trim()) update((st) => setNickname(st, key, nick));
  };
  let add = (replace) => {
    save();
    update((st) => addToTeam(st, key, replace));
    onNext();
  };
  let line = meet.milestone
    ? `A milestone brought ${label} out of hiding! It joined your crew.`
    : meet.isNew
      ? meet.dup
        ? `${sp.meet} Another ${label}${meet.stage ? `, already Lv ${levelOf(mine.xp || 0)}` : ""}! It wants to join your crew too.`
        : `${sp.meet} ${label}${meet.stage ? `, already Lv ${levelOf(mine.xp || 0)}` : ""} wants to join your crew!`
      : `${sp.meet} It's ${displayName(sp, S.kaiju.owned[sp.id]).toUpperCase()} again! +${meet.bonus} XP.`;
  return (
    <div className="kj-recap-in kj-meet">
      <KaijuStage
        sp={formArt(sp, stageFor(sp, mine.xp || 0))}
        className="kj-meet-stage"
      >
        <span className={"kj-rarity r-" + sp.rarity}>
          {sp.rarity.toUpperCase()}
        </span>
        <span className="kj-stage-types">
          {sp.types.map((t) => (
            <TypeChip key={t} type={t} />
          ))}
        </span>
      </KaijuStage>
      <div className="kj-textbox">{line}</div>
      {meet.isNew && !swap && (
        <label className="kj-nick">
          <span className="sr-only">Nickname</span>
          <input
            value={nick}
            maxLength={24}
            placeholder={`Give ${fname} a nickname`}
            onChange={(e) => setNick(e.target.value)}
          />
        </label>
      )}
      {meet.isNew && swap && (
        <div className="kj-swap">
          <div className="kj-swap-h">Your team is full. Who sits out?</div>
          {team.map((id) => {
            let s2 = speciesOf(S.kaiju, id);
            return (
              <button key={id} className="kj-swap-b" onClick={() => add(id)}>
                <span className="kj-swap-t">
                  <KaijuThumb
                    sp={formArt(s2, stageFor(s2, S.kaiju.owned[id].xp))}
                    box={40}
                  />
                </span>
                {displayName(s2, S.kaiju.owned[id])}
              </button>
            );
          })}
          <button className="kj-link" onClick={() => setSwap(false)}>
            Back
          </button>
        </div>
      )}
      {meet.isNew && !swap && (
        <React.Fragment>
          <button
            className="btn big kj-yellow"
            onClick={() => (team.length < TEAM_SIZE ? add() : setSwap(true))}
          >
            Add to Team
          </button>
          <button
            className="kj-link"
            onClick={() => {
              save();
              onNext();
            }}
          >
            Keep in Collection
          </button>
        </React.Fragment>
      )}
      {!meet.isNew && (
        <button className="btn big kj-yellow" onClick={onNext}>
          Continue
        </button>
      )}
    </div>
  );
}

export function KaijuRecap({ S, result, update, onDone }) {
  let steps = [
    ...(result.gains.length ? [{ kind: "team" }] : []),
    ...result.meets.map((m) => ({ kind: "meet", meet: m })),
  ];
  let [i, setI] = useState(0);
  useEffect(() => {
    if (!steps.length) onDone();
  }, []);
  useEffect(() => {
    let el = document.querySelector(".kj-recap");
    if (el) el.scrollTop = 0;
  }, [i]);
  if (!steps.length || !S.kaiju) return null;
  let step = steps[Math.min(i, steps.length - 1)];
  let next = () => (i + 1 < steps.length ? setI(i + 1) : onDone());
  return (
    <div
      className={"kj-recap" + (step.kind === "meet" ? " dark" : "")}
      role="dialog"
      aria-modal="true"
      aria-label={step.kind === "meet" ? "A kaiju appeared" : "Team XP"}
    >
      {step.kind === "team" ? (
        <TeamStep S={S} result={result} onNext={next} />
      ) : (
        <MeetStep
          key={i}
          S={S}
          meet={step.meet}
          update={update}
          onNext={next}
        />
      )}
    </div>
  );
}
