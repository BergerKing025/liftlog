import React, { useMemo, useState } from "react";
import { addWeighIn } from "../../logic/bodyweight.js";
import { Plus } from "../../ui/icons.jsx";
import { MEDAL_TIERS } from "../../constants.js";
import { NAMES, iconFor } from "../../components/MedalBadges.jsx";
import { ACHIEVEMENTS } from "../../data/achievements.js";
import { computeAchievements } from "../../logic/achievements.js";
import { WorkoutCalendar } from "../log/WorkoutCalendar.jsx";
import { MeScreen } from "../me/MeScreen.jsx";

const ACH_PTS = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a.pts]));
import { addDays, fmtNum, formatShortDate, today } from "../../lib/format.js";
import { hrefFor, navigate } from "../../lib/router.js";
import {
  entriesFor,
  getExerciseConfig,
  realSets,
} from "../../logic/exercises.js";
import { computeMedals, latestWeighIn } from "../../logic/medals.js";
import { rotationOf } from "../../logic/routines.js";
import { fmtPace, runMinutes } from "../../logic/runs.js";
import {
  activityByDate,
  vacationDays,
  weekStartDay,
  weekStartOf,
  weeklyStreaks,
  weeklyWorkoutCounts,
} from "../../logic/schedule.js";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dow = (d) => DOW[new Date(d + "T12:00:00").getDay()];
const short = (n) =>
  n >= 10000
    ? fmtNum(Math.round(n / 100) / 10) + "k"
    : fmtNum(Math.round(n * 10) / 10);
const go = (href) => (ev) => {
  if (ev) ev.preventDefault();
  navigate(href);
  if (window.scrollTo) window.scrollTo(0, 0);
};

function MedalDisc({ m, tier, next }) {
  let Icon = iconFor(m.cat, m.name === "Run", m.timed);
  return (
    <span
      className={
        "home-md" + (tier ? " m-" + tier : " none") + (next ? " next" : "")
      }
      role="img"
      aria-label={next ? "Next: " + tier : tier || "No medal yet"}
    >
      <Icon size={next ? 13 : 16} aria-hidden="true" />
    </span>
  );
}

function GoalHero({ t, n, goal, streak, week }) {
  let have = streak.thisCount;
  let pct = Math.min(1, have / goal) * 100;
  let left = goal - have;
  let last = week[week.length - 1];
  let todayDone = week.some((w) => w.d === n && w.lift);
  let daysLeft = week.filter(
    (w) => w.d > n || (w.d === n && !todayDone),
  ).length;
  let vac = vacationDays(t);
  let vacWeek = week.some((w) => vac.has(w.d));
  let wk = (x) => `${x} ${x === 1 ? "week" : "weeks"}`;
  let msg;
  if (left <= 0) msg = "Weekly goal hit. Nice work.";
  else if (vacWeek) msg = "Vacation week, so your streak is safe.";
  else if (left > daysLeft)
    msg = "Not enough days left to hit the goal this week.";
  else
    msg = `${left} more ${left === 1 ? "workout" : "workouts"} by ${last.label === "Sat" ? "Saturday" : DAY_FULL[last.label]} ${streak.cur ? "keeps it alive" : "starts a new streak"}.`;
  return (
    <div className="home-hero">
      <div
        className={"home-ring" + (left <= 0 ? " hit" : "")}
        style={{ "--p": pct + "%" }}
        role="img"
        aria-label={`${have} of ${goal} workouts this week`}
      >
        <span className="disp">{`${have}/${goal}`}</span>
      </div>
      <div className="grow">
        <div className="home-hero-n disp">
          {streak.cur}
          <span>{streak.cur === 1 ? " week streak" : " week streak"}</span>
        </div>
        <div className="small muted">{`${msg} Best ${wk(streak.best)}.`}</div>
      </div>
    </div>
  );
}

const DAY_FULL = {
  Sun: "Sunday",
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};

function WeekBars({ t, n, goal }) {
  let data = useMemo(
    () => weeklyWorkoutCounts(t, n, 12),
    [t.log, t.vacations, t.settings.weekStart, n],
  );
  let max = Math.max(goal + 1, ...data.map((d) => d.sessions));
  return (
    <div className="home-wb">
      <div className="home-wb-bars">
        <div
          className="home-wb-goal"
          style={{ bottom: (goal / max) * 100 + "%" }}
        >
          <span>{`Goal ${goal}`}</span>
        </div>
        {data.map((d, i) => {
          let cur = i === data.length - 1;
          return (
            <div
              key={d.week}
              className="home-wb-col"
              title={`Week of ${d.week}: ${d.sessions} ${d.sessions === 1 ? "workout" : "workouts"}`}
            >
              <i
                className={cur ? "cur" : d.sessions < goal ? "lo" : ""}
                style={{ height: (d.sessions / max) * 100 + "%" }}
              />
            </div>
          );
        })}
      </div>
      <div className="home-wb-x">
        {data.map((d, i) => (
          <span key={d.week}>
            {i === data.length - 1 ? "This wk" : i % 4 === 0 ? d.week : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

// Heaviest set of each session, oldest first.
function topWeights(t, name) {
  return entriesFor(t.log, name)
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((e) => ({
      date: e.date,
      w: Math.max(0, ...realSets(e.sets || []).map((s) => s.w || 0)),
    }))
    .filter((e) => e.w > 0);
}

// The desktop landing page: today's workout first, then progress widgets.
export function HomeScreen({ S: t, dark, update, notify, U }) {
  let n = today();
  let [wOpen, setWOpen] = useState(false);
  let [wVal, setWVal] = useState("");
  let [wDate, setWDate] = useState(n);
  let draft = t.draft;
  let items = (draft && draft.items) || [];
  let setCount = items.reduce((a, i) => a + (i.sets || []).length, 0);
  let doneSets = items.reduce(
    (a, i) => a + (i.sets || []).filter((s) => s.done).length,
    0,
  );
  let lw = latestWeighIn(t);
  let lastRun = useMemo(
    () =>
      t.log
        .filter((e) => e.ex === "Run" && e.sets && e.sets[0])
        .sort((a, b) => (a.date < b.date ? 1 : -1))[0],
    [t.log],
  );
  let medals = useMemo(
    () => computeMedals(t),
    [t.log, t.baselines, t.settings.profile, t.custom, t.overrides, t.weights],
  );
  let closest = medals
    .filter((m) => m.next != null && m.total > 0)
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 7);
  let spread = [0, 1, 2, 3, 4].map(
    (l) => medals.filter((m) => m.level === l).length,
  );
  let names = useMemo(
    () =>
      [...new Set(t.log.map((e) => e.ex))].filter(
        (x) => x !== "Run" && getExerciseConfig(x, t).mode !== "time",
      ),
    [t.log, t.custom],
  );
  let records = useMemo(() => {
    let out = [];
    names.forEach((x) => {
      let best = 0;
      topWeights(t, x).forEach((s, i) => {
        if (i > 0 && s.w > best)
          out.push({ ex: x, w: s.w, prev: best, date: s.date });
        best = Math.max(best, s.w);
      });
    });
    return out.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 7);
  }, [t.log, names]);
  let attention = useMemo(() => {
    let active = new Set(rotationOf(t).flatMap((r) => t.plan[r] || []));
    let out = [];
    [...active].forEach((x) => {
      if (x === "Run" || getExerciseConfig(x, t).mode === "time") return;
      let tw = topWeights(t, x);
      if (!tw.length) return;
      let last = tw[tw.length - 1];
      let gap = Math.round((Date.parse(n) - Date.parse(last.date)) / 864e5);
      let recent = tw.slice(-4);
      if (gap >= 14)
        out.push({
          ex: x,
          what: `not trained in ${gap} days`,
          tag: "Overdue",
          sort: gap,
        });
      else if (recent.length === 4 && recent.every((s) => s.w === recent[0].w))
        out.push({
          ex: x,
          what: `same weight for ${recent.length} sessions`,
          tag: "Stalled",
          sort: 10,
        });
    });
    return out.sort((a, b) => b.sort - a.sort).slice(0, 5);
  }, [t.log, t.plan, t.rotation]);
  let act = activityByDate(t);
  let vac = vacationDays(t);
  let start = weekStartOf(n, weekStartDay(t));
  let week = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    let d = addDays(start, i);
    let a = act[d];
    let routines = (t.workouts || [])
      .filter((w) => w.date === d)
      .map((w) => w.day);
    let runs = t.log.filter((e) => e.date === d && e.ex === "Run");
    let what, tag;
    if (a) {
      let parts = [];
      if (a.lift)
        parts.push(routines.length ? routines.join(" + ") : "Workout");
      if (a.run)
        parts.push(
          runs[0] && runs[0].sets[0]
            ? `Run, ${fmtNum(runs[0].sets[0].w)} mi`
            : "Run",
        );
      what = parts.join(" · ");
      tag = d === n ? "today" : "done";
    } else if (vac.has(d)) {
      what = "Vacation";
      tag = "rest";
    } else if (d === n) {
      what = "\u2013";
      tag = "today";
    } else if (d > n) {
      what = "–";
      tag = "";
    } else {
      what = "Rest";
      tag = "rest";
    }
    return { d, label: dow(d), what, tag, lift: a && a.lift };
  });
  let TAG = { done: "Done", today: "Today", rest: "Rest" };
  let runPace =
    lastRun && lastRun.sets[0].w > 0
      ? runMinutes(lastRun.sets[0]) / lastRun.sets[0].w
      : 0;
  let ach = useMemo(
    () => computeAchievements(t, n),
    [t.log, t.workouts, t.weights, t.settings],
  );
  let achPts = ach
    .filter((x) => x.unlocked)
    .reduce((s2, x) => s2 + (ACH_PTS[x.id] || 0), 0);
  let achN = ach.filter((x) => x.unlocked).length;
  let me = { S: t, dark, update, notify, U };
  let wGoal = t.settings.weeklyGoal || 3;
  let streak = useMemo(
    () => weeklyStreaks(t, wGoal, n),
    [t.log, wGoal, t.vacations, t.settings.weekStart],
  );
  let saveW = () => {
    let w = parseFloat(wVal);
    if (!(w >= 50 && w <= 700) || !wDate)
      return notify("Enter a weight between 50 and 700 lb.");
    update((X) => addWeighIn(X, wDate, w));
    setWVal("");
    setWOpen(false);
    notify("Weigh-in saved.");
  };
  return (
    <div className="home">
      <h1 className="sr-only">Dashboard</h1>
      <MeScreen
        {...me}
        part="head"
        extraStats={[
          { v: achN, small: "/" + ach.length, label: "Achievements" },
        ]}
        headAction={
          <button
            className="btn home-wbtn"
            aria-expanded={wOpen}
            onClick={() => setWOpen(!wOpen)}
          >
            <Plus size={16} aria-hidden="true" />
            Add Weigh-In
          </button>
        }
      />
      {wOpen && (
        <section className="card home-wform">
          <label className="field">
            Weight (lb)
            <input
              className="inp"
              inputMode="decimal"
              autoFocus
              value={wVal}
              onChange={(e) => setWVal(e.target.value.replace(/[^\d.]/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && saveW()}
            />
          </label>
          <label className="field">
            Date
            <input
              className="inp"
              type="date"
              value={wDate}
              max={n}
              onChange={(e) => setWDate(e.target.value)}
            />
          </label>
          <button className="btn" onClick={saveW}>
            Save
          </button>
          <button className="btn ghost" onClick={() => setWOpen(false)}>
            Cancel
          </button>
        </section>
      )}
      <MeScreen {...me} part="body" />
      <section className="card home-cal">
        <WorkoutCalendar S={t} update={update} local bare />
        <div className="home-cal-side">
          <GoalHero t={t} n={n} goal={wGoal} streak={streak} week={week} />
          <section className="home-week">
            <h2 className="disp">This Week</h2>
            <div className="home-strip">
              {week.map((w) => (
                <a
                  key={w.d}
                  className={
                    "home-sd" +
                    (w.tag === "done" ||
                    (w.tag === "today" && w.what !== "\u2013")
                      ? " done"
                      : "") +
                    (w.d === n ? " today" : "") +
                    (w.d > n ? " fut" : "")
                  }
                  href={hrefFor.day(w.d)}
                  onClick={go(hrefFor.day(w.d))}
                  title={w.what}
                >
                  <span className="small">{w.label}</span>
                  <b>{+w.d.slice(8)}</b>
                  {w.d === n ? (
                    <span className="home-tag t-today">Today</span>
                  ) : (
                    <span className="home-sd-w">{w.what}</span>
                  )}
                </a>
              ))}
            </div>
          </section>
          <section className="home-wpw">
            <h2 className="disp">Workouts per Week</h2>
            <WeekBars t={t} n={n} goal={wGoal} />
          </section>
        </div>
      </section>
      <div className="home-row home-pair">
        <section className="card home-closest">
          <div className="card-head">
            <h2 className="disp">Closest Medals</h2>
            <a
              href={hrefFor.tab("medals")}
              onClick={go(hrefFor.tab("medals"))}
              className="small strong home-link"
            >
              All Medals
            </a>
          </div>
          {closest.length ? (
            closest.map((m) => (
              <a
                key={m.key}
                className="home-cm"
                href={hrefFor.exercise(m.name)}
                onClick={go(hrefFor.exercise(m.name))}
              >
                <MedalDisc m={m} tier={m.tier} />
                <span className="home-cm-t">
                  <span className="home-cm-n">{m.name}</span>
                  <span className="small muted">
                    {m.cat === "max"
                      ? m.timed
                        ? "Longest Hold"
                        : "Max Weight"
                      : NAMES[m.cat](m.name === "Run", m.timed)}
                  </span>
                </span>
                <span className="home-bar">
                  <i
                    className={"m-" + MEDAL_TIERS[m.level]}
                    style={{ width: Math.min(100, m.progress * 100) + "%" }}
                  />
                </span>
                <span className="home-cm-v">{`${short(m.total)}/${short(m.next)}`}</span>
                <MedalDisc m={m} tier={MEDAL_TIERS[m.level]} next />
              </a>
            ))
          ) : (
            <p className="muted small">
              Log a few workouts to start earning medals.
            </p>
          )}
        </section>
        <section className="card">
          <h2 className="disp">Recent Records</h2>
          {records.length ? (
            records.map((r) => (
              <a
                key={r.ex + r.date}
                className="home-li"
                href={hrefFor.exercise(r.ex)}
                onClick={go(hrefFor.exercise(r.ex))}
              >
                <span>
                  <span className="strong">{r.ex}</span>
                  <span className="muted">{` · ${fmtNum(r.w)} lb, up from ${fmtNum(r.prev)}`}</span>
                </span>
                <span className="muted">
                  {r.date === n ? "Today" : formatShortDate(r.date)}
                </span>
              </a>
            ))
          ) : (
            <p className="muted small">No records yet.</p>
          )}
        </section>
      </div>

      <section className="card">
        <h2 className="disp">Medals</h2>
        <div className="home-spread">
          {["No Medal", ...MEDAL_TIERS].map((name, i) => (
            <div
              key={name}
              className={"home-sp" + (i ? " m-" + name : " none")}
            >
              <span className="disp">{spread[i]}</span>
              <span>{name}</span>
            </div>
          ))}
        </div>
      </section>

      <MeScreen {...me} part="fatigue" />
      <section className="card">
        <h2 className="disp">Needs Attention</h2>
        {attention.length ? (
          attention.map((a) => (
            <a
              key={a.ex}
              className="home-li"
              href={hrefFor.exercise(a.ex)}
              onClick={go(hrefFor.exercise(a.ex))}
            >
              <span>
                <span className="strong">{a.ex}</span>
                <span className="muted">{" · " + a.what}</span>
              </span>
              <span className="home-tag t-warn">{a.tag}</span>
            </a>
          ))
        ) : (
          <p className="muted small">Nothing needs attention right now.</p>
        )}
      </section>
    </div>
  );
}
