import React from "react";
import { useMemo, useState } from "react";
import {
  addDays,
  fmtHoldTimes,
  fmtNum,
  formatShortDate,
  pad2,
  parseDate,
  toISODate,
  today,
} from "../../lib/format.js";
import { fmtSets, getExerciseConfig, realSets } from "../../logic/exercises.js";
import { fmtPace, runMinutes } from "../../logic/runs.js";
import {
  activityByDate,
  vacationDays,
  weekStartDay,
  weekStartOf,
  weeklyStreaks,
} from "../../logic/schedule.js";
import { ChevronLeft, ChevronRight, Minus, Plus } from "../../ui/icons.jsx";

export function WorkoutCalendar({ S: t, update }) {
  let n = today();
  let [a, l] = useState(n.slice(0, 8) + "01");
  let [o, u] = useState(null);
  let i = t.settings.weeklyGoal || 3;
  let r = useMemo(() => activityByDate(t), [t.log]);
  let f = useMemo(
    () => weeklyStreaks(t, i, n),
    [t.log, i, t.vacations, t.settings.weekStart],
  );
  let h = useMemo(() => vacationDays(t), [t.vacations]);
  let c = (() => {
    let F = weekStartOf(n, weekStartDay(t));
    for (let z = 0; z < 7; z++) {
      if (h.has(addDays(F, z))) {
        return true;
      }
    }
    return false;
  })();
  let p = parseDate(a);
  let C = (p.getDay() - weekStartDay(t) + 7) % 7;
  let k = new Date(p.getFullYear(), p.getMonth() + 1, 0).getDate();
  let v = [];
  for (let F = 0; F < C; F++) {
    v.push(null);
  }
  for (let F = 1; F <= k; F++) {
    v.push(a.slice(0, 8) + pad2(F));
  }
  let N = t.log.length
    ? t.log
        .map((F) => F.date)
        .sort()[0]
        .slice(0, 8) + "01"
    : a;
  let S = a === n.slice(0, 8) + "01";
  let w = (F) => {
    let z = parseDate(a);
    z.setMonth(z.getMonth() + F);
    l(toISODate(z).slice(0, 8) + "01");
    u(null);
  };
  let b = v.filter((F) => F && r[F]).length;
  let L = o ? t.log.filter((F) => F.date === o) : [];
  let U = (F) =>
    update((z) => ({
      ...z,
      settings: {
        ...z.settings,
        weeklyGoal: Math.min(7, Math.max(1, F)),
      },
    }));
  return (
    <section className="card">
      <h2 className="disp">Workout Calendar</h2>
      <div className="stats">
        <div className="stat">
          <span className="disp stat-n">
            {f.thisCount}
            {" of "}
            {i}
          </span>
          <span className="small muted">This Week</span>
        </div>
        <div className="stat">
          <span className="disp stat-n">
            {f.cur} {f.cur === 1 ? "wk" : "wks"}
          </span>
          <span className="small muted">Current Streak</span>
        </div>
        <div className="stat">
          <span className="disp stat-n">
            {f.best} {f.best === 1 ? "wk" : "wks"}
          </span>
          <span className="small muted">Best Streak</span>
        </div>
      </div>
      {c && (
        <p className="small muted vacnote">
          {"There is a vacation day this week, so it can't break your streak."}
        </p>
      )}
      <div className="stepper small">
        <span className="muted">Weekly goal</span>
        <button
          className="step"
          aria-label="Lower weekly goal"
          onClick={() => U(i - 1)}
          disabled={i <= 1}
        >
          <Minus size={14} />
        </button>
        <span className="strong">
          {i} {i === 1 ? "workout" : "workouts"}
        </span>
        <button
          className="step"
          aria-label="Raise weekly goal"
          onClick={() => U(i + 1)}
          disabled={i >= 7}
        >
          <Plus size={14} />
        </button>
      </div>
      <div className="cal-head">
        <button
          className="cal-nav"
          aria-label="Previous month"
          onClick={() => w(-1)}
          disabled={a <= N}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="cal-title disp" aria-live="polite">
          {p.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </div>
        <button
          className="cal-nav"
          aria-label="Next month"
          onClick={() => w(1)}
          disabled={S}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="cal-grid">
        {(weekStartDay(t) === 1
          ? ["M", "T", "W", "T", "F", "S", "S"]
          : ["S", "M", "T", "W", "T", "F", "S"]
        ).map((F, z) => (
          <span key={z} className="cal-h" aria-hidden="true">
            {F}
          </span>
        ))}
        {v.map((F, z) =>
          F ? (
            <button
              key={F}
              className={
                "cal-d" +
                (r[F]
                  ? r[F].lift && r[F].run
                    ? " both"
                    : r[F].lift
                      ? " lift"
                      : " run"
                  : "") +
                (!r[F] && h.has(F) ? " vac" : "") +
                (F === n ? " today" : "") +
                (F === o ? " sel" : "") +
                (F > n ? " future" : "")
              }
              aria-pressed={F === o}
              aria-label={`${formatShortDate(F)}${!r[F] && h.has(F) ? ", vacation" : ""}${r[F] ? (r[F].lift && r[F].run ? ", trained and ran" : r[F].lift ? ", trained" : ", ran") : ""}`}
              onClick={() => u(o === F ? null : F)}
            >
              {+F.slice(8)}
            </button>
          ) : (
            <span key={"b" + z} />
          ),
        )}
      </div>
      <p className="legend small muted">
        <span>
          <i className="dot-lift" />
          Trained
        </span>
        <span>
          <i className="dot-run" />
          Run
        </span>
        <span>
          <i className="dot-both" />
          Run + Trained
        </span>
        <span>
          <i className="dot-vac" />
          Vacation
        </span>
      </p>
      <p
        className="small muted"
        style={{
          marginTop: 4,
        }}
      >
        {b} {b === 1 ? "day" : "days"}
        {" this month"}
      </p>
      {o && (
        <div className="daypanel">
          {L.length === 0 ? (
            <p className="small muted">Nothing logged.</p>
          ) : (
            L.map((F) => (
              <p key={F.id} className="small">
                <span className="strong">{F.ex}</span>{" "}
                <span className="muted">
                  {F.ex === "Run"
                    ? `${fmtNum(F.sets[0].w)} mi in ${fmtPace(runMinutes(F.sets[0]))}`
                    : getExerciseConfig(F.ex, t).mode === "time"
                      ? fmtHoldTimes(realSets(F.sets).map((z) => z.r))
                      : fmtSets(F.sets)}
                </span>
              </p>
            ))
          )}
        </div>
      )}
    </section>
  );
}
