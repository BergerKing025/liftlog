import React, { useMemo } from "react";
import { MEDAL_TIERS } from "../../constants.js";
import { ACHIEVEMENTS } from "../../data/achievements.js";
import { computeAchievements } from "../../logic/achievements.js";
import { WeeklyWorkoutsCard } from "../log/LogScreen.jsx";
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
    return out.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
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
      what = draft ? draft.day : "Today";
      tag = "today";
    } else if (d > n) {
      what = "–";
      tag = "";
    } else {
      what = "Rest";
      tag = "rest";
    }
    return { d, label: dow(d), what, tag };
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
  return (
    <div className="home">
      <h1 className="sr-only">Dashboard</h1>
      <MeScreen {...me} part="head" />
      <MeScreen {...me} part="body" />
      <div className="home-row home-pair">
        <WorkoutCalendar S={t} update={update} local />
        <WeeklyWorkoutsCard S={t} dark={dark} weeks={12} fill />
      </div>
      <div className="home-row home-mid">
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
                <span className="home-cm-n">{m.name}</span>
                <span className="muted">{m.label}</span>
                <span className="home-bar">
                  <i
                    className={"m-" + MEDAL_TIERS[m.level]}
                    style={{ width: Math.min(100, m.progress * 100) + "%" }}
                  />
                </span>
                <span className="home-cm-v">{`${short(m.total)}/${short(m.next)} · ${MEDAL_TIERS[m.level]}`}</span>
              </a>
            ))
          ) : (
            <p className="muted small">
              Log a few workouts to start earning medals.
            </p>
          )}
        </section>
        <section className="card home-week">
          <h2 className="disp">This Week</h2>
          {week.map((w) => (
            <a
              key={w.d}
              className="home-wk"
              href={hrefFor.day(w.d)}
              onClick={go(hrefFor.day(w.d))}
            >
              <span className="home-wk-d">{w.label}</span>
              <span className={"grow" + (w.tag === "today" ? " strong" : "")}>
                {w.what}
              </span>
              {w.tag && (
                <span className={"home-tag t-" + w.tag}>{TAG[w.tag]}</span>
              )}
            </a>
          ))}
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
          <a
            className="home-sp home-ach"
            href={hrefFor.tab("medals")}
            onClick={go(hrefFor.tab("medals"))}
          >
            <span className="disp">
              {achPts}
              <small>/1000</small>
            </span>
            <span>{`Achievements \u00B7 ${achN} of ${ach.length}`}</span>
          </a>
        </div>
      </section>

      <MeScreen {...me} part="fatigue" />
      <div className="home-row home-pair">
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
    </div>
  );
}
