import React from "react";
import { useEffect, useMemo, useState } from "react";
import { stepGoalOf, useAllSteps } from "../../logic/health.js";
import {
  addDays,
  fmtHoldTimes,
  fmtNum,
  fmtThousands,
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
import { hrefFor, navigate } from "../../lib/router.js";

// Shown next to the streak in a week with a vacation day: the streak
// can't break this week.
export function VacMark({ corner }) {
  return (
    <span
      className={"vac-mark" + (corner ? " corner" : "")}
      role="img"
      aria-label="Vacation this week, streak is safe"
      title="Vacation this week. Your streak is safe."
    />
  );
}

export function WorkoutCalendar({
  S: t,
  update,
  month,
  local,
  bare,
  onDay,
  onMonth,
}) {
  let n = today();
  let [a, l] = useState(
    month && /^\d{4}-\d{2}$/.test(month) ? month + "-01" : n.slice(0, 8) + "01",
  );
  // Back and forward between months change the address, not this screen.
  useEffect(() => {
    let m =
      month && /^\d{4}-\d{2}$/.test(month)
        ? month + "-01"
        : n.slice(0, 8) + "01";
    l(m);
  }, [month]);
  useEffect(() => {
    if (onMonth) onMonth(a.slice(0, 7));
  }, [a]);
  let stepMap = useAllSteps(t.uid);
  let stepGoal = stepGoalOf(t);
  let hasSteps = Object.keys(stepMap).length > 0;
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
    let m = toISODate(z).slice(0, 8) + "01";
    l(m);
    if (local) return;
    navigate(
      m === n.slice(0, 8) + "01"
        ? hrefFor.tab("log")
        : hrefFor.month(m.slice(0, 7)),
      { replace: true },
    );
  };
  let b = v.filter((F) => F && r[F]).length;
  return (
    <section className="card">
      {!bare && <h2 className="disp">Workout Calendar</h2>}
      {!bare && (
        <div className="stats">
          <div className="stat">
            <span className="disp stat-n">{b}</span>
            <span className="small muted">
              {b === 1 ? "Workout" : "Workouts"}
            </span>
          </div>
          <div className="stat">
            {c && <VacMark corner />}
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
      )}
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
                (F > n ? " future" : "")
              }
              aria-label={`${formatShortDate(F)}${!r[F] && h.has(F) ? ", vacation" : ""}${r[F] ? (r[F].lift && r[F].run ? ", trained and ran" : r[F].lift ? ", trained" : ", ran") : ""}${stepMap[F] >= stepGoal ? ", step goal hit" : ""}`}
              disabled={F > n}
              onClick={() => (onDay ? onDay(F) : navigate(hrefFor.day(F)))}
            >
              {stepMap[F] >= stepGoal && <span className="cal-steps" />}
              <span className="cal-n">{+F.slice(8)}</span>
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
        {hasSteps && (
          <span>
            <i className="dot-steps" />
            {fmtThousands(stepGoal) + "+ steps"}
          </span>
        )}
      </p>
    </section>
  );
}
