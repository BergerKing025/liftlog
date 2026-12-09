import React, { useMemo } from "react";
import {
  fmtHoldTimes,
  fmtNum,
  fmtThousands,
  parseDate,
  today,
} from "../../lib/format.js";
import { goBack, hrefFor, navigate } from "../../lib/router.js";
import {
  fmtSets,
  getExerciseConfig,
  makeDeloadFilter,
  realSets,
} from "../../logic/exercises.js";
import { fmtPace, runMinutes } from "../../logic/runs.js";
import { activityByDate, vacationDays } from "../../logic/schedule.js";
import { ChevronLeft, ChevronRight } from "../../ui/icons.jsx";

// One day from the Log calendar: what you did, plus links to each exercise.
export function DayPage({ date, S: t }) {
  let longDate = parseDate(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  let entries = t.log.filter((e) => e.date === date);
  let runs = entries.filter((e) => e.ex === "Run");
  let lifts = entries.filter((e) => e.ex !== "Run");
  let isDeload = makeDeloadFilter(t);
  let routines = (t.workouts || []).filter((w) => w.date === date);
  let weighIn = (t.weights || []).find((w) => w.date === date);
  let onVacation = vacationDays(t).has(date);
  let days = useMemo(() => Object.keys(activityByDate(t)).sort(), [t.log]);
  let prev = [...days].reverse().find((d) => d < date);
  let next = days.find((d) => d > date && d <= today());
  let setsText = (e) =>
    getExerciseConfig(e.ex, t).mode === "time"
      ? fmtHoldTimes(realSets(e.sets).map((s) => s.r))
      : fmtSets(e.sets);
  let totalSets = lifts.reduce((n, e) => n + realSets(e.sets).length, 0);
  let volume = lifts.reduce(
    (n, e) =>
      getExerciseConfig(e.ex, t).mode === "time"
        ? n
        : n + realSets(e.sets).reduce((m, s) => m + s.r * s.w, 0),
    0,
  );
  return (
    <div className="stack">
      <button
        className="back"
        onClick={() => goBack(hrefFor.month(date.slice(0, 7)))}
      >
        <ChevronLeft size={20} aria-hidden="true" />
        Log
      </button>
      <section className="card">
        <h1 className="disp page-title">{longDate}</h1>
        <p className="muted small">
          {routines.length
            ? routines.map((w) => w.day).join(" + ")
            : lifts.length
              ? "Workout"
              : runs.length
                ? "Run"
                : onVacation
                  ? "Vacation"
                  : "Rest day"}
          {routines.some((w) => w.deload) && (
            <span className="tag tag-deload">Deload</span>
          )}
          {onVacation && (routines.length || entries.length) ? (
            <span className="tag tag-deload">Vacation</span>
          ) : null}
        </p>
        {lifts.length > 0 && (
          <div className="stats two day-stats">
            <div className="stat">
              <span className="disp stat-n">{totalSets}</span>
              <span className="small muted">Sets</span>
            </div>
            <div className="stat">
              <span className="disp stat-n">{fmtThousands(volume)}</span>
              <span className="small muted">Volume (lb)</span>
            </div>
          </div>
        )}
        {entries.length === 0 && (
          <p className="small muted day-empty">Nothing logged this day.</p>
        )}
        {lifts.map((e) => (
          <a key={e.id} className="dayrow" href={hrefFor.exercise(e.ex)}>
            <span className="grow">
              <span className="small strong">{e.ex}</span>
              <span className="small muted">
                {setsText(e)}
                {isDeload(e) && !routines.some((w) => w.deload) ? (
                  <span className="tag tag-deload">Deload</span>
                ) : null}
              </span>
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </a>
        ))}
        {runs.map((e) => (
          <a key={e.id} className="dayrow" href={hrefFor.exercise("Run")}>
            <span className="grow">
              <span className="small strong">Run</span>
              <span className="small muted">
                {`${fmtNum(e.sets[0].w)} mi in ${fmtPace(runMinutes(e.sets[0]))}`}
              </span>
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </a>
        ))}
        {weighIn && (
          <p className="small muted day-weigh">
            {`Weighed in at ${fmtNum(weighIn.w)} lb.`}
          </p>
        )}
      </section>
      <div className="day-nav">
        {prev ? (
          <a
            className="btn ghost sm"
            href={hrefFor.day(prev)}
            onClick={(ev) => {
              ev.preventDefault();
              navigate(hrefFor.day(prev), { replace: true });
            }}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Previous
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a
            className="btn ghost sm"
            href={hrefFor.day(next)}
            onClick={(ev) => {
              ev.preventDefault();
              navigate(hrefFor.day(next), { replace: true });
            }}
          >
            Next
            <ChevronRight size={16} aria-hidden="true" />
          </a>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
