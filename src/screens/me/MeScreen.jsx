import { chartColors } from "../../styles/theme.js";
import React, { useEffect, useMemo, useState } from "react";
import { DEFAULT_WEEKLY_SET_GOALS, MUSCLES } from "../../constants.js";
import { appIconSvg, svgDataUrl } from "../../data/appIcons.js";
import { fmtNum, today } from "../../lib/format.js";
import { goBack, hrefFor, navigate } from "../../lib/router.js";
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
import { TeamRow } from "../../components/TeamRow.jsx";
import { WorkoutCalendar } from "../log/WorkoutCalendar.jsx";
import { TrainerPic } from "./TrainerPic.jsx";
import { useAllSteps } from "../../logic/health.js";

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
  sub,
}) {
  let show = (k) => !part || part === k;
  let l = today();
  let allSteps = useAllSteps(t.uid);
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
  // Mobile: the Trainer tab is a set of tiles, each opening its own page.
  let mob = !part && t.settings.layout !== "desktop";
  let view = !mob
    ? "all"
    : ["steps", "weight", "calendar", "fatigue"].includes(sub)
      ? sub
      : "hub";
  let stepDay = Object.keys(allSteps)
    .filter((d) => d <= l && allSteps[d] != null)
    .sort()
    .pop();
  let stepsToday = stepDay ? allSteps[stepDay] : null;
  let stepsWhen = !stepDay
    ? "today"
    : stepDay === l
      ? "today"
      : new Date(stepDay + "T12:00:00").toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
  let toHub = () => goBack(hrefFor.tab("me"));
  let pageTitle = {
    steps: "STEPS",
    weight: "WEIGHT",
    calendar: "CALENDAR",
    fatigue: "MUSCLE FATIGUE",
  };
  let tiles = [
    [
      "steps",
      "STEPS",
      stepsToday != null ? stepsToday.toLocaleString("en-US") : "–",
      stepsWhen,
      "#/me/steps",
    ],
    ["weight", "WEIGHT", lw ? fmtNum(lw.w) : "–", "lb", "#/me/weight"],
    [
      "calendar",
      "CALENDAR",
      `${thisWeek}/${goal}`,
      "this week",
      "#/me/calendar",
    ],
    ["challenges", "CHALLENGES", String(medals), "medals", "#/medals"],
    ["gymdex", "GYMDEX", `${dexFound}/${DEX.length}`, "found", "#/gymdex"],
  ];
  return (
    <div
      className={
        part ? "stack" : "kj-gba me-gba" + (view === "hub" ? " me-hub" : "")
      }
    >
      {!part && (view === "all" || view === "hub") && (
        <GbaBar title="TRAINER" tab menu />
      )}
      {!part && view !== "all" && view !== "hub" && (
        <GbaBar title={pageTitle[view]} onBack={toHub} />
      )}
      {!part && (view === "all" || view === "hub") && (
        <div className="me-toprow">
          <div className="gba-win me-card">
            <div className="me-card-top">
              {view === "hub" ? (
                <a
                  className="me-card-av me-card-av-link"
                  href="#/me/fatigue"
                  aria-label="Muscle fatigue"
                  onClick={(ev) => {
                    ev.preventDefault();
                    navigate("#/me/fatigue");
                  }}
                >
                  <img
                    src={svgDataUrl(appIconSvg(me.icon))}
                    alt=""
                    width="64"
                    height="64"
                  />
                  <span className="me-card-av-go" aria-hidden="true">
                    ▶
                  </span>
                </a>
              ) : (
                <div className="me-card-av">
                  <img
                    src={svgDataUrl(appIconSvg(me.icon))}
                    alt=""
                    width="64"
                    height="64"
                  />
                </div>
              )}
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
          {view === "all" && (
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
          )}
        </div>
      )}
      {view === "hub" && (
        <div className="me-tiles">
          {tiles.map(([k, label, n, unit, href]) => (
            <a
              key={k}
              className="gba-win me-tile"
              href={href}
              onClick={(ev) => {
                ev.preventDefault();
                navigate(href);
              }}
            >
              <TrainerPic name={k} size={56} />
              <span className="me-tile-l">{label}</span>
              <span className="me-tile-n">
                {n} <small>{unit}</small>
              </span>
            </a>
          ))}
        </div>
      )}
      {!part && (view === "all" || view === "calendar") && (
        <div className="me-cal">
          <WorkoutCalendar
            S={t}
            update={update}
            local
            noTitle={view === "calendar"}
          />
        </div>
      )}
      {part && show("head") && (
        <div className="home-head">
          <div className="home-top">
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
            </div>
            <div className="gba-win home-team">
              <TeamRow S={t} box={48} />
            </div>
          </div>
          {headAction}
        </div>
      )}
      {view === "weight" && (
        <BodyWeightCard
          S={t}
          update={update}
          notify={notify}
          C={o}
          hideAdd={false}
        />
      )}
      {view === "steps" && <StepsCard S={t} />}
      {show("body") && (view === "all" || part) && (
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
      {show("fatigue") && (view === "all" || view === "fatigue" || part) && (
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
