import { chartColors } from "../../styles/theme.js";
import React, { useEffect, useMemo, useState } from "react";
import { DEFAULT_WEEKLY_SET_GOALS, MUSCLES } from "../../constants.js";
import { appIconSvg, svgDataUrl } from "../../data/appIcons.js";
import { fmtNum, today } from "../../lib/format.js";
import { hrefFor, navigate } from "../../lib/router.js";
import { bmi } from "../../logic/bodyweight.js";
import { daysSinceTrained, muscleFatigue } from "../../logic/fatigue.js";
import {
  computeMedals,
  getProfile,
  latestWeighIn,
} from "../../logic/medals.js";
import {
  weeklySetsByMuscle,
  weeklyWorkoutCounts,
} from "../../logic/schedule.js";
import { Menu } from "../../ui/icons.jsx";
import { DEX, formArt } from "../../data/kaiju.js";
import {
  TEAM_SIZE,
  copiesOf,
  displayName,
  speciesOf,
  stageFor,
} from "../../logic/kaiju.js";
import { KaijuThumb } from "../kaiju/KaijuArt.jsx";
import { GbaBar, kaijuPickHref, setBrowse } from "../kaiju/KaijuHome.jsx";
import { computeCoins } from "../../logic/coins.js";
import { CoinIcon } from "../../components/CoinIcon.jsx";
import { BodyWeightCard } from "./BodyWeightCard.jsx";
import { StepsCard } from "./StepsCard.jsx";
import { MuscleMap } from "./MuscleMap.jsx";

// The Me tab: who you are, your body numbers and how recovered you are.
export function MeScreen({
  S: t,
  dark,
  update,
  notify,
  U,
  part,
  extraStats,
  headAction,
}) {
  let show = (k) => !part || part === k;
  let l = today();
  // Selecting a muscle swaps Sets per Muscle for that muscle's details.
  let desk = true;
  let [mSel, setMSel] = useState(null);
  let [slotEl, setSlotEl] = useState(null);
  // Clicking anywhere except a muscle, a bar or the muscle's own
  // details goes back to the full Sets per Muscle list.
  useEffect(() => {
    if (!desk || !mSel) return;
    let off = (ev) => {
      if (!ev.target.closest('.mm-fig [role="button"], .bar-row, .mm-detail'))
        setMSel(null);
    };
    document.addEventListener("click", off);
    return () => document.removeEventListener("click", off);
  }, [desk, mSel]);
  let o = chartColors(dark);
  let me = U.users.find((u) => u.id === U.current) || U.users[0];
  let y = getProfile(t);
  let lw = latestWeighIn(t);
  let bodyW = lw ? lw.w : y.weightSet ? y.weight : null;
  let b = bmi(bodyW, y.heightIn);
  let chips = [
    (y.sex === "female" ? "Female" : "Male") + (y.ageSet ? " · " + y.age : ""),
    y.heightIn
      ? `${Math.floor(y.heightIn / 12)}\u2032 ${Math.round(y.heightIn % 12)}\u2033`
      : null,
    b ? "BMI " + fmtNum(b) : null,
  ].filter(Boolean);
  let kj = t.kaiju;
  let team = (kj && kj.picked !== false ? kj.team || [] : [])
    .filter((id) => kj.owned[id])
    .map((id) => ({ id, sp: speciesOf(kj, id), o: kj.owned[id] }))
    .filter((m) => m.sp);
  let workouts = useMemo(
    () => new Set(t.log.filter((e) => e.ex !== "Run").map((e) => e.date)).size,
    [t.log],
  );
  let thisWeek = weeklyWorkoutCounts(t, l, 1)[0].sessions;
  let goal = t.settings.weeklyGoal || 3;
  let medals = useMemo(
    () => computeMedals(t).filter((m) => m.level > 0).length,
    [t.log, t.baselines, t.settings.profile, t.custom, t.overrides, t.weights],
  );
  let D = weeklySetsByMuscle(t, l);
  let x = t.settings.goals || DEFAULT_WEEKLY_SET_GOALS;
  let T =
    Math.max(
      1,
      ...MUSCLES.map((E) =>
        Math.max(D[E] || 0, (x[E] || DEFAULT_WEEKLY_SET_GOALS[E] || [0, 0])[1]),
      ),
    ) * 1.2;
  let coins = useMemo(
    () => computeCoins(t).balance,
    [t.log, t.achSeen, t.coinsSpent],
  );
  let dexFound = useMemo(
    () =>
      kj
        ? DEX.filter((e) => {
            let key = copiesOf(kj, e.sp.id)[0];
            return !!key && stageFor(e.sp, kj.owned[key].xp) >= e.stage;
          }).length
        : 0,
    [kj],
  );
  let openTeammate = (id) => (ev) => {
    ev.preventDefault();
    setBrowse(team.map((m) => "#/kaiju/" + m.id));
    navigate("#/kaiju/" + id);
  };
  return (
    <div className={part ? "stack" : "kj-gba me-gba"}>
      {!part && (
        <GbaBar
          title="ME"
          right={
            <button
              className="gba-set"
              aria-label="Settings"
              onClick={() => navigate(hrefFor.settings())}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          }
        />
      )}
      {!part && (
        <div className="me-toprow">
          <div className="gba-win me-card">
            <div className="me-card-top">
              <div className="me-card-av">
                <img
                  src={svgDataUrl(appIconSvg(me.icon))}
                  alt=""
                  width="64"
                  height="64"
                />
              </div>
              <div className="grow">
                <div className="me-card-namerow">
                  <h2 className="me-card-name">{me.name.toUpperCase()}</h2>
                  <span
                    className="me-card-coins"
                    aria-label={`${coins.toLocaleString()} coins`}
                  >
                    <CoinIcon size={16} />
                    {coins.toLocaleString()}
                  </span>
                </div>
                <div className="me-card-chips">
                  {chips.map((c) => (
                    <span key={c} className="me-card-chip">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            {kj && kj.picked !== false && (
              <div className="me-card-team" aria-label="Your team">
                <span className="me-card-lbl">TEAM</span>
                {team.map(({ id, sp, o }) => (
                  <a
                    key={id}
                    className="me-card-mate"
                    href={"#/kaiju/" + id}
                    title={displayName(sp, o)}
                    aria-label={displayName(sp, o)}
                    onClick={openTeammate(id)}
                  >
                    <KaijuThumb sp={formArt(sp, stageFor(sp, o.xp))} box={44} />
                  </a>
                ))}
                {Array.from(
                  { length: Math.max(0, TEAM_SIZE - team.length) },
                  (_, i) => (
                    <a
                      key={"open" + i}
                      className="me-card-open"
                      href={kaijuPickHref}
                      aria-label="Open team slot: add a kaiju"
                      onClick={(ev) => {
                        ev.preventDefault();
                        navigate(kaijuPickHref);
                      }}
                    >
                      +
                    </a>
                  ),
                )}
              </div>
            )}
          </div>
          <div className="me-gstats">
            <div className="gba-win me-gstat">
              <b>{workouts}</b>
              <span>WORKOUTS</span>
            </div>
            <div className="gba-win me-gstat">
              <b>
                {thisWeek}
                <small>/{goal}</small>
              </b>
              <span>THIS WEEK</span>
            </div>
            <a
              className="gba-win me-gstat tap"
              href="#/gymdex"
              onClick={(ev) => {
                ev.preventDefault();
                navigate("#/gymdex");
              }}
            >
              <b>
                {dexFound}
                <small>/{DEX.length}</small>
              </b>
              <span>DEX ▶</span>
            </a>
            <a
              className="gba-win me-gstat tap"
              href="#/medals"
              onClick={(ev) => {
                ev.preventDefault();
                navigate("#/medals");
              }}
            >
              <b>{medals}</b>
              <span>CHALLENGES ▶</span>
            </a>
          </div>
        </div>
      )}
      {part && show("head") && (
        <div className="me-headrow">
          <div className="me-head">
            <img
              className="me-avatar"
              src={svgDataUrl(appIconSvg(me.icon))}
              alt=""
              width="64"
              height="64"
            />
            <div className="grow">
              <h2 className="disp me-name">{me.name}</h2>
              <div className="me-chips">
                {chips.map((c) => (
                  <span key={c} className="me-chip">
                    {c}
                  </span>
                ))}
              </div>
            </div>
            {team.length > 0 && (
              <div className="me-team" aria-label="Your team">
                {team.map(({ id, sp, o }) => (
                  <a
                    key={id}
                    className="me-teammate"
                    href={"#/kaiju/" + id}
                    title={displayName(sp, o)}
                    aria-label={displayName(sp, o)}
                    onClick={(ev) => {
                      ev.preventDefault();
                      setBrowse(team.map((m) => "#/kaiju/" + m.id));
                      navigate("#/kaiju/" + id);
                    }}
                  >
                    <KaijuThumb sp={formArt(sp, stageFor(sp, o.xp))} box={48} />
                  </a>
                ))}
              </div>
            )}
          </div>
          {!part && (
            <div className="me-stats">
              <div className="me-stat">
                <b>{workouts}</b>
                <span>Workouts</span>
              </div>
              {!part && (
                <div className="me-stat">
                  <b>
                    {thisWeek}
                    <small>/{goal}</small>
                  </b>
                  <span>This Week</span>
                </div>
              )}
              <a
                className="me-stat me-stat-link"
                href="#/medals"
                onClick={(ev) => {
                  ev.preventDefault();
                  navigate("#/medals");
                }}
              >
                <b>{medals}</b>
                <span>Medals ›</span>
              </a>
              {(extraStats || []).map((x) => (
                <div className="me-stat" key={x.label}>
                  <b>
                    {x.v}
                    {x.small && <small>{x.small}</small>}
                  </b>
                  <span>{x.label}</span>
                </div>
              ))}
            </div>
          )}
          {headAction}
        </div>
      )}
      {show("body") && (
        <div className="me-pair">
          <BodyWeightCard
            S={t}
            update={update}
            notify={notify}
            C={o}
            hideAdd={false}
          />
          <StepsCard S={t} />
        </div>
      )}
      {show("fatigue") && (
        <section className="card">
          <h2 className="disp">Muscle Fatigue</h2>
          <div className="me-fat">
            <div className="me-fat-map">
              <MuscleMap
                wk={D}
                goals={x}
                fat={muscleFatigue(t, l)}
                last={daysSinceTrained(t, l)}
                S={t}
                n={l}
                sel={desk ? mSel : undefined}
                onSel={desk ? setMSel : undefined}
                slot={desk && mSel ? slotEl : null}
              />
            </div>
            {desk && mSel && (
              <div className="mm-numbers">
                <div ref={setSlotEl} />
              </div>
            )}
            <div className="mm-numbers" hidden={!!(desk && mSel)}>
              <h3 className="disp tbl-h">Sets per Muscle</h3>
              <div className="bars">
                {MUSCLES.map((E) => {
                  let I = D[E] || 0;
                  let Z = x[E] || DEFAULT_WEEKLY_SET_GOALS[E] || [0, 0];
                  let ae = I < Z[0] ? "low" : I <= Z[1] ? "ok" : "high";
                  return (
                    <div
                      className={"bar-row" + (desk ? " tap" : "")}
                      key={E}
                      {...(desk
                        ? {
                            role: "button",
                            tabIndex: 0,
                            onClick: () => setMSel(E),
                            onKeyDown: (ev) => {
                              if (ev.key === "Enter" || ev.key === " ") {
                                ev.preventDefault();
                                setMSel(E);
                              }
                            },
                          }
                        : {})}
                    >
                      <span className="small bar-l">{E}</span>
                      <div
                        className="bar-track"
                        aria-label={`${E}: ${fmtNum(I)} sets, goal ${Z[0]} to ${Z[1]}`}
                      >
                        <div
                          className="band"
                          style={{
                            left: (Z[0] / T) * 100 + "%",
                            width: ((Z[1] - Z[0]) / T) * 100 + "%",
                          }}
                        />
                        <div
                          className={"bar-fill " + ae}
                          style={{
                            width: Math.min(100, (I / T) * 100) + "%",
                          }}
                        />
                      </div>
                      <span className="small bar-v">
                        {fmtNum(I)}
                        <span className="muted goalr">
                          {" of "}
                          {Z[0]}
                          {" to "}
                          {Z[1]}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
