import { GbaBar } from "../kaiju/KaijuHome.jsx";
import { useSteps } from "../../logic/health.js";
import React, { useMemo, useState } from "react";
import {
  addDays,
  formatShortDate,
  fmtHoldTimes,
  fmtNum,
  fmtThousands,
  parseDate,
  today,
} from "../../lib/format.js";
import { goBack, hrefFor, navigate } from "../../lib/router.js";
import {
  fmtSets,
  fmtTimedSets,
  getExerciseConfig,
  makeDeloadFilter,
  realSets,
} from "../../logic/exercises.js";
import { fmtPace, runMinutes } from "../../logic/runs.js";
import { activityByDate, vacationDays } from "../../logic/schedule.js";
import {
  ChevronLeft,
  ChevronRight,
  Footprints,
  Pencil,
  Scale,
} from "../../ui/icons.jsx";
import { LogEditor } from "../settings/LogEditor.jsx";
import { Modal } from "../../components/Modal.jsx";

// One day from the Log calendar: what you did, plus links to each exercise.
export function DayPage({ date, S: t, update, notify, onDate, only }) {
  let steps = useSteps(t.uid, date);
  let desk = t.settings.layout === "desktop";
  let [editing, setEditing] = useState(false);
  let isToday = date === today();
  let shortDate = parseDate(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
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
  // Step one calendar day at a time, rest days included, from the first
  // logged day up to today.
  // With `only` (sorted dates, e.g. one routine's sessions) the arrows step
  // between those dates instead.
  let at = only ? only.indexOf(date) : -1;
  let prev = only
    ? at > 0
      ? only[at - 1]
      : null
    : days.length && date > days[0]
      ? addDays(date, -1)
      : null;
  let next = only
    ? at >= 0 && at < only.length - 1
      ? only[at + 1]
      : null
    : date < today()
      ? addDays(date, 1)
      : null;
  let setsText = (e) =>
    getExerciseConfig(e.ex, t).mode === "time"
      ? fmtTimedSets(e.sets)
      : fmtSets(e.sets);
  let totalSets = lifts.reduce((n, e) => n + realSets(e.sets).length, 0);
  let volume = lifts.reduce(
    (n, e) =>
      getExerciseConfig(e.ex, t).mode === "time"
        ? n
        : n + realSets(e.sets).reduce((m, s) => m + s.r * s.w, 0),
    0,
  );
  let arrows = (
    <div className="day-arrows">
      {[
        [prev, only ? "Previous session" : "Previous day", ChevronLeft],
        [next, only ? "Next session" : "Next day", ChevronRight],
      ].map(([d, label, Icon]) =>
        d ? (
          <a
            key={label}
            className="iconbtn"
            href={hrefFor.day(d)}
            aria-label={label}
            onClick={(ev) => {
              ev.preventDefault();
              if (onDate) onDate(d);
              else navigate(hrefFor.day(d), { replace: true });
            }}
          >
            <Icon size={20} aria-hidden="true" />
          </a>
        ) : (
          <span key={label} className="iconbtn off" aria-hidden="true">
            <Icon size={20} />
          </span>
        ),
      )}
    </div>
  );
  let barTitle = new Date(date + "T12:00:00")
    .toLocaleDateString("en-US", { month: "short", day: "numeric" })
    .toUpperCase();
  return (
    <div className={"kj-gba me-gba day-gba" + (desk && !onDate ? " desk" : "")}>
      {onDate ? (
        <div className="day-top">
          <span />
          {arrows}
        </div>
      ) : (
        <GbaBar
          title={barTitle}
          onBack={() =>
            desk ? navigate(hrefFor.tab("home")) : goBack(hrefFor.tab("me"))
          }
          right={arrows}
        />
      )}
      <section className="card">
        <div className="day-head">
          <div className="grow">
            <p className="small muted day-date">
              {shortDate}
              {routines.some((w) => w.deload) && (
                <span className="tag tag-deload">Deload</span>
              )}
              {onVacation && (routines.length || entries.length) ? (
                <span className="tag tag-deload">Vacation</span>
              ) : null}
            </p>
            <h1 className="disp page-title">
              {routines.length
                ? routines.map((w) => w.day).join(" + ")
                : lifts.length
                  ? "Workout"
                  : runs.length
                    ? "Run"
                    : onVacation
                      ? "Vacation"
                      : isToday
                        ? "Today"
                        : "Rest Day"}
            </h1>
            <p
              className="day-steps"
              aria-label={weighIn ? undefined : "No weigh-in"}
            >
              <Scale size={15} aria-hidden="true" />
              {weighIn ? `${fmtNum(weighIn.w)} lb` : "\u2013"}
            </p>
            <p
              className="day-steps"
              aria-label={steps != null ? undefined : "No steps"}
            >
              <Footprints size={15} aria-hidden="true" />
              {steps != null
                ? `${steps.toLocaleString("en-US")} ${steps === 1 ? "step" : "steps"}`
                : "\u2013"}
            </p>
          </div>
          <button
            className="btn ghost sm"
            aria-pressed={editing}
            onClick={() => setEditing(!editing)}
          >
            {editing && !(desk && !onDate) ? (
              "Done"
            ) : (
              <React.Fragment>
                <Pencil size={14} aria-hidden="true" />
                Edit
              </React.Fragment>
            )}
          </button>
        </div>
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
        {!editing && entries.length === 0 && (
          <p className="small muted day-empty">
            {isToday ? "Nothing logged yet today." : "Nothing logged this day."}
          </p>
        )}
        {!editing &&
          lifts.map((e) => (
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
        {!editing &&
          runs.map((e) => (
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
      </section>
      {editing && !(desk && !onDate) && (
        <LogEditor S={t} update={update} notify={notify} date={date} />
      )}
      {editing && desk && !onDate && (
        <Modal
          title={`Edit ${formatShortDate(date)}`}
          onClose={() => setEditing(false)}
        >
          <LogEditor S={t} update={update} notify={notify} date={date} />
        </Modal>
      )}
    </div>
  );
}
