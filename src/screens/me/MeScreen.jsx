import React, { useMemo, useState } from "react";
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
import { Check, ChevronDown, ChevronUp, Menu } from "../../ui/icons.jsx";
import { BodyWeightCard } from "./BodyWeightCard.jsx";
import { MuscleMap } from "./MuscleMap.jsx";

// The Me tab: who you are, your body numbers and how recovered you are.
export function MeScreen({ S: t, dark, update, notify, U }) {
  let l = today();
  let o = dark
    ? {
        grid: "#2C3832",
        tick: "#9AA8A0",
        bar: "#E9EEEA",
        line: "#7DB6EA",
        cursor: "#232E28",
        dot: "#5F7384",
      }
    : {
        grid: "#D3DAD4",
        tick: "#5C6A62",
        bar: "#18231E",
        line: "#2F5E8C",
        cursor: "#E3E8E3",
        dot: "#8FA0AE",
      };
  let [pick, setPick] = useState(false);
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
  return (
    <div className="stack">
      <div className="me-top">
        <h1 className="sr-only">Me</h1>
        <button
          className="iconbtn"
          aria-label="Settings"
          onClick={() => navigate(hrefFor.settings())}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="me-head">
        <img
          className="me-avatar"
          src={svgDataUrl(appIconSvg(me.icon))}
          alt=""
          width="64"
          height="64"
        />
        <div className="grow">
          <button
            className="me-name"
            aria-expanded={pick}
            onClick={() => setPick(!pick)}
          >
            <span className="disp">{me.name}</span>
            {pick ? (
              <ChevronUp size={18} aria-hidden="true" />
            ) : (
              <ChevronDown size={18} aria-hidden="true" />
            )}
          </button>
          <button
            className="me-chips"
            aria-label="Edit profile"
            onClick={() => navigate(hrefFor.settings("profile"))}
          >
            {chips.map((c) => (
              <span key={c} className="me-chip">
                {c}
              </span>
            ))}
          </button>
        </div>
      </div>
      {pick && (
        <div className="card me-users">
          {U.users.map((u) => (
            <button
              key={u.id}
              className="me-user"
              disabled={U.busy}
              onClick={async () => {
                setPick(false);
                if (u.id !== U.current) await U.switchTo(u.id);
              }}
            >
              <img
                src={svgDataUrl(appIconSvg(u.icon))}
                alt=""
                width="32"
                height="32"
              />
              <span className="grow strong">{u.name}</span>
              {u.id === U.current && <Check size={18} aria-hidden="true" />}
            </button>
          ))}
          <button
            className="btn ghost sm"
            onClick={() => navigate(hrefFor.settings("users"))}
          >
            Manage Users
          </button>
        </div>
      )}
      <div className="me-stats">
        <div className="me-stat">
          <b>{workouts}</b>
          <span>Workouts</span>
        </div>
        <div className="me-stat">
          <b>
            {thisWeek}
            <small>/{goal}</small>
          </b>
          <span>This Week</span>
        </div>
        <button
          className="me-stat"
          onClick={() => navigate(hrefFor.tab("medals"))}
        >
          <b>{medals}</b>
          <span>Medals</span>
        </button>
      </div>
      <BodyWeightCard S={t} update={update} notify={notify} C={o} />
      <section className="card">
        <h2 className="disp">Muscle Fatigue</h2>
        <MuscleMap
          wk={D}
          goals={x}
          fat={muscleFatigue(t, l)}
          last={daysSinceTrained(t, l)}
        />
        <details className="more mm-numbers">
          <summary>Sets per muscle</summary>
          <p className="muted small">
            The shaded band is your weekly goal for each muscle. Change the
            goals in Settings.
          </p>
          <div className="bars">
            {MUSCLES.map((E) => {
              let I = D[E] || 0;
              let Z = x[E] || DEFAULT_WEEKLY_SET_GOALS[E] || [0, 0];
              let ae = I < Z[0] ? "low" : I <= Z[1] ? "ok" : "high";
              return (
                <div className="bar-row" key={E}>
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
        </details>
      </section>
    </div>
  );
}
