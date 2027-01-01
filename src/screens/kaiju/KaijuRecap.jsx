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
import { GbaBar } from "./KaijuHome.jsx";
import { computeCoins } from "../../logic/coins.js";
import { describeNext } from "../../logic/progression.js";
import { describePR } from "../../logic/records.js";

// Plays after Finish Workout: the team's XP, then each kaiju met.

function GbaXpBar({ before, after }) {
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
    <div className="gba-exp kj-rc-exp" aria-hidden="true">
      <span>EXP</span>
      <i>
        <b
          style={{
            width: (go ? to : from) * 100 + "%",
            transition: "width .9s steps(12)",
          }}
        />
      </i>
    </div>
  );
}

// Page 1: the team's EXP from this workout.
function TeamStep({ S, result, onNext }) {
  let owned = S.kaiju.owned;
  return (
    <div className="kj-gba kj-rc">
      <GbaBar title="WORKOUT" right={(result.day || "").toUpperCase()} />
      <div className="gba-win gba-text kj-rc-lead">
        <p>
          {result.day || "Workout"} complete! {result.sets}{" "}
          {result.sets === 1 ? "set" : "sets"}
          {result.pr
            ? `, ${result.prs} ${result.prs === 1 ? "PR" : "PRs"}`
            : ""}
          .
        </p>
      </div>
      {result.gains.map((g) => {
        let sp = speciesOf(S.kaiju, g.id);
        let o = owned[g.id];
        let lvA = levelOf(g.before);
        let lvB = levelOf(g.after);
        return (
          <div className="gba-win kj-teamcard kj-rc-card" key={g.id}>
            <div className="kj-teamopen">
              <div className="kj-tthumb">
                <KaijuThumb sp={formArt(sp, stageFor(sp, g.after))} />
              </div>
              <div className="kj-tbody">
                <div className="kj-trow">
                  <span className="kj-tname">
                    {displayName(sp, o).toUpperCase()}
                  </span>
                  <span className="kj-tlv">
                    {lvB > lvA ? (
                      <React.Fragment>
                        Lv{lvA}▶<b className="kj-rc-up">{lvB}</b>
                      </React.Fragment>
                    ) : (
                      `Lv${lvB}`
                    )}
                  </span>
                </div>
                <div className="kj-types">
                  {sp.types.map((t) => (
                    <TypeChip key={t} type={t} />
                  ))}
                </div>
                <GbaXpBar before={g.before} after={g.after} />
                <div className="kj-tsub">
                  +{g.after - g.before} EXP
                  {g.bonus
                    ? ` · ${g.base} + ${g.bonus} TYPE BONUS`
                    : ` · NO ${sp.types.join(" OR ").toUpperCase()} SETS`}
                </div>
                {g.evolved && (
                  <div className="kj-rc-evolved">
                    Evolved into {formName(sp, g.after)}!
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div className="gba-win kj-rc-rows">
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
        <div className="kj-rc-sum">
          <span>Every kaiju earns</span>
          <b>{result.base} EXP</b>
        </div>
        <div className="kj-rc-note">
          <span>Type bonus: each set on its muscles</span>
          <b>+{TYPE_BONUS}</b>
        </div>
        <div className="kj-rc-note">
          <span>One-type kaiju: each set on its muscle</span>
          <b>+{TYPE_BONUS * 2}</b>
        </div>
      </div>
      <button className="gba-btn" onClick={onNext}>
        <span>CONTINUE</span>
        <span aria-hidden="true">▶</span>
      </button>
    </div>
  );
}

const TIER_COLORS = {
  Bronze: "#D08A4A",
  Silver: "#B8C0CC",
  Gold: "#F0C040",
  Platinum: "#9CE0EC",
};

// Page 2: coins, achievements, medals, PRs and what changes next time.
function ResultsStep({ S, summary, onNext }) {
  let c = summary.coins || { total: 0, sets: 0, ach: 0, medals: 0 };
  let balance = computeCoins(S).balance;
  let ach = summary.ach || [];
  let medals = summary.unlocks || [];
  let prs = summary.prs || [];
  let next = summary.next || [];
  return (
    <div className="kj-gba kj-rc">
      <GbaBar title="RESULTS" right={(summary.day || "").toUpperCase()} />
      <div className="gba-win kj-rc-coins">
        <div className="kj-rc-coinhead">
          <CoinIcon size={28} />
          <span className="kj-rc-coinn">+{c.total}</span>
          <span className="kj-rc-coinl">COINS</span>
        </div>
        <div className="kj-rc-rows flat">
          <div>
            <span>From sets</span>
            <b>{c.sets}</b>
          </div>
          {c.ach > 0 && (
            <div>
              <span>From achievements</span>
              <b>{c.ach}</b>
            </div>
          )}
          {c.medals > 0 && (
            <div>
              <span>From medals</span>
              <b>{c.medals}</b>
            </div>
          )}
          <div className="kj-rc-sum">
            <span>Balance</span>
            <b>{balance.toLocaleString()}</b>
          </div>
        </div>
      </div>
      {ach.length > 0 && (
        <div className="gba-win kj-rc-list">
          <div className="kj-rc-h">ACHIEVEMENTS</div>
          {ach.map((a) => (
            <div key={a.id} className="kj-rc-item">
              <span className="kj-rc-star" aria-hidden="true">
                ★
              </span>
              <span className="kj-rc-t">{a.title}</span>
              <b>+{a.pts}</b>
            </div>
          ))}
        </div>
      )}
      {medals.length > 0 && (
        <div className="gba-win kj-rc-list">
          <div className="kj-rc-h">MEDALS</div>
          {medals.map((m, i) => (
            <div key={i} className="kj-rc-item">
              <span
                className="kj-rc-tier"
                style={{ background: TIER_COLORS[m.tier] }}
              >
                {m.tier.toUpperCase()}
              </span>
              <span className="kj-rc-t">
                {m.name}, {m.label}
              </span>
            </div>
          ))}
        </div>
      )}
      {prs.length > 0 && (
        <div className="gba-win kj-rc-list">
          <div className="kj-rc-h">NEW PERSONAL BESTS</div>
          {prs.map((d) => (
            <div key={d.name} className="kj-rc-item col">
              <span className="kj-rc-t">{d.name}</span>
              <span className="kj-rc-s">{describePR(d)}</span>
            </div>
          ))}
        </div>
      )}
      {next.length > 0 && (
        <div className="gba-win kj-rc-list">
          <div className="kj-rc-h">NEXT TIME</div>
          {next.map((d) => (
            <div key={d.name} className="kj-rc-item col">
              <span className="kj-rc-t">{d.name}</span>
              <span className={"kj-rc-s kj-rc-k-" + d.kind}>
                {describeNext(d)}
              </span>
            </div>
          ))}
        </div>
      )}
      <button className="gba-btn" onClick={onNext}>
        <span>CONTINUE</span>
        <span aria-hidden="true">▶</span>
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

export function KaijuRecap({ S, summary, update, onDone }) {
  let result = summary.kaiju;
  let hasKaiju = !!(S.kaiju && result);
  let steps = [
    ...(hasKaiju && result.gains.length ? [{ kind: "team" }] : []),
    { kind: "results" },
    ...(hasKaiju ? result.meets.map((m) => ({ kind: "meet", meet: m })) : []),
  ];
  let [i, setI] = useState(0);
  useEffect(() => {
    let el = document.querySelector(".kj-recap");
    if (el) el.scrollTop = 0;
  }, [i]);
  let step = steps[Math.min(i, steps.length - 1)];
  let next = () => (i + 1 < steps.length ? setI(i + 1) : onDone());
  return (
    <div
      className={
        "kj-recap" + (step.kind === "meet" ? " dark" : " kj-recap-gba")
      }
      role="dialog"
      aria-modal="true"
      aria-label={
        step.kind === "meet"
          ? "A kaiju appeared"
          : step.kind === "team"
            ? "Team EXP"
            : "Workout results"
      }
    >
      {step.kind === "team" ? (
        <TeamStep S={S} result={result} onNext={next} />
      ) : step.kind === "results" ? (
        <ResultsStep S={S} summary={summary} onNext={next} />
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
