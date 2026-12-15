import React, { useMemo, useState } from "react";
import { Modal } from "../../components/Modal.jsx";
import { DayPage } from "../day/DayPage.jsx";
import { MEDAL_TIERS } from "../../constants.js";
import { NAMES, iconFor } from "../../components/MedalBadges.jsx";
import { WorkoutCalendar } from "../log/WorkoutCalendar.jsx";
import { stepGoalOf, useAllSteps } from "../../logic/health.js";
import { ActivityYear } from "./ActivityYear.jsx";
import { MeScreen } from "../me/MeScreen.jsx";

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

function GoalHero({ goal, streak, month }) {
  let wk = (x) => `${x} ${x === 1 ? "wk" : "wks"}`;
  let have = streak.thisCount;
  let pct = Math.min(1, have / goal) * 100;
  let hit = have >= goal;
  return (
    <div className="home-hero">
      <div
        className={"home-ring" + (hit ? " hit" : "")}
        style={{ "--p": pct + "%" }}
        role="img"
        aria-label={`${have} of ${goal} workouts this week`}
      >
        <span className="disp">{`${have}/${goal}`}</span>
      </div>
      <div className="home-hero-s">
        <span className="disp">{wk(streak.cur)}</span>
        <span className="small muted">Current Streak</span>
      </div>
      <div className="home-hero-s">
        <span className="disp">{wk(streak.best)}</span>
        <span className="small muted">Best Streak</span>
      </div>
      <div className="home-hero-s">
        <span className="disp">{month}</span>
        <span className="small muted">This Month</span>
      </div>
    </div>
  );
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// Totals for the month the calendar is showing, next to last month's.
function MonthSummary({ t, month, n }) {
  let steps = useAllSteps(t.uid);
  let goal = stepGoalOf(t);
  let vac = useMemo(() => vacationDays(t), [t.vacations]);
  let prevOf = (m) => {
    let y = +m.slice(0, 4);
    let mo = +m.slice(5);
    return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
  };
  let totals = (m) => {
    let o = { w: new Set(), sets: 0, runs: 0, mi: 0, vac: 0, sg: 0, sd: 0 };
    t.log.forEach((e) => {
      if (e.date.slice(0, 7) !== m) return;
      if (e.ex === "Run") {
        o.runs++;
        o.mi += (e.sets[0] && e.sets[0].w) || 0;
      } else {
        o.w.add(e.date);
        o.sets += realSets(e.sets).length;
      }
    });
    let days = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate();
    for (let i = 1; i <= days; i++) {
      let d = `${m}-${String(i).padStart(2, "0")}`;
      if (d > n) break;
      if (vac.has(d) && !o.w.has(d)) o.vac++;
      if (steps[d] != null) {
        o.sd++;
        if (steps[d] >= goal) o.sg++;
      }
    }
    o.w = o.w.size;
    return o;
  };
  let cur = useMemo(() => totals(month), [month, t.log, steps, vac, n]);
  let pm = prevOf(month);
  let prev = useMemo(() => totals(pm), [pm, t.log, steps, vac, n]);
  let pName = MONTH_NAMES[+pm.slice(5) - 1].slice(0, 3);
  let vs = (b) => (
    <span className="small muted">{`${pName}: ${fmtNum(b)}`}</span>
  );
  let tile = (label, value, sub) => (
    <div className="home-ms-t">
      <span className="small muted">{label}</span>
      <b className="disp">{value}</b>
      {sub}
    </div>
  );
  return (
    <section className="home-ms">
      <div className="home-ms-grid">
        {tile("Workouts", cur.w, vs(prev.w))}
        {tile("Sets", fmtNum(cur.sets), vs(prev.sets))}
        {tile(
          "Runs",
          cur.runs,
          <span className="small muted">
            {cur.runs ? `${+cur.mi.toFixed(1)} mi` : "\u2013"}
          </span>,
        )}
        {tile(
          "Step Goal",
          cur.sg,
          <span className="small muted">
            {cur.sd ? `of ${cur.sd} days` : "No data"}
          </span>,
        )}
      </div>
      <p className="small muted home-ms-vac">
        {cur.vac > 0
          ? `${cur.vac} vacation ${cur.vac === 1 ? "day" : "days"}`
          : "\u00a0"}
      </p>
    </section>
  );
}

// Lifting days per month for the last 12 months; the calendar's month is
// highlighted and clicking a bar moves the calendar there.
function MonthBars({ t, n, month, onPick }) {
  let data = useMemo(() => {
    let days = {};
    t.log.forEach((e) => {
      if (e.ex !== "Run")
        (days[e.date.slice(0, 7)] = days[e.date.slice(0, 7)] || new Set()).add(
          e.date,
        );
    });
    let out = [];
    let y = +n.slice(0, 4);
    let m = +n.slice(5, 7);
    for (let i = 0; i < 12; i++) {
      let ym = `${y}-${String(m).padStart(2, "0")}`;
      out.unshift({ ym, c: days[ym] ? days[ym].size : 0 });
      m--;
      if (m === 0) {
        m = 12;
        y--;
      }
    }
    // Start at the first month with a workout, but show at least six.
    let first = Object.keys(days).sort()[0];
    let i = first ? out.findIndex((d) => d.ym >= first) : 0;
    return out.slice(Math.max(0, Math.min(i, out.length - 6)));
  }, [t.log, n]);
  let max = Math.max(1, ...data.map((d) => d.c));
  let cur = n.slice(0, 7);
  return (
    <div className="home-wb home-mb">
      <div className="home-wb-bars">
        {data.map((d) => (
          <button
            key={d.ym}
            className={"home-wb-col" + (d.ym === month ? " sel" : "")}
            aria-label={`${MONTH_NAMES[+d.ym.slice(5) - 1]} ${d.ym.slice(0, 4)}: ${d.c} ${d.c === 1 ? "workout" : "workouts"}`}
            aria-pressed={d.ym === month}
            onClick={() => onPick(d.ym)}
          >
            <span className="home-mb-n">{d.c || ""}</span>
            <i
              className={d.ym === cur ? "cur" : ""}
              style={{ height: (d.c / max) * 100 + "%" }}
            />
          </button>
        ))}
      </div>
      <div className="home-wb-x">
        {data.map((d) => (
          <span key={d.ym} className={d.ym === month ? "on" : ""}>
            {MONTH_NAMES[+d.ym.slice(5) - 1].slice(0, 3)}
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
  let TAG = { done: "Done", today: "Today", rest: "Rest" };
  let runPace =
    lastRun && lastRun.sets[0].w > 0
      ? runMinutes(lastRun.sets[0]) / lastRun.sets[0].w
      : 0;
  let me = { S: t, dark, update, notify, U };
  let [calMonth, setCalMonth] = useState(today().slice(0, 7));
  let [dayOpen, setDayOpen] = useState(null);
  let wGoal = t.settings.weeklyGoal || 3;
  let streak = useMemo(
    () => weeklyStreaks(t, wGoal, n),
    [t.log, wGoal, t.vacations, t.settings.weekStart],
  );
  let act = activityByDate(t);
  return (
    <div className="home">
      <h1 className="sr-only">Dashboard</h1>
      <MeScreen
        {...me}
        part="head"
        headAction={
          <GoalHero
            goal={wGoal}
            streak={streak}
            month={
              Object.keys(act).filter(
                (d) => d.slice(0, 7) === n.slice(0, 7) && act[d].lift,
              ).length
            }
          />
        }
      />
      <MeScreen {...me} part="body" />
      <section className="card home-cal">
        <WorkoutCalendar
          S={t}
          update={update}
          local
          bare
          onDay={setDayOpen}
          month={calMonth}
          onMonth={setCalMonth}
        />
        <div className="home-cal-side">
          <MonthSummary t={t} month={calMonth} n={n} />
          <section className="home-wpw">
            <h2 className="disp">Workouts per Month</h2>
            <MonthBars t={t} n={n} month={calMonth} onPick={setCalMonth} />
          </section>
        </div>
      </section>

      <ActivityYear S={t} onDay={setDayOpen} />
      <MeScreen {...me} part="fatigue" />
      <div className="home-row home-pair">
        <section className="card home-closest">
          <div className="card-head">
            <h2 className="disp">Medals</h2>
            <a
              href={hrefFor.tab("medals")}
              onClick={go(hrefFor.tab("medals"))}
              className="small strong home-link"
            >
              All Medals
            </a>
          </div>
          <div className="home-spread sm">
            {["No Medal", ...MEDAL_TIERS].map((name, i) => (
              <a
                key={name}
                className={"home-sp" + (i ? " m-" + name : " none")}
                href={"#/medals/" + (i ? name.toLowerCase() : "none")}
                onClick={go("#/medals/" + (i ? name.toLowerCase() : "none"))}
              >
                <span className="disp">{spread[i]}</span>
                <span>{name}</span>
              </a>
            ))}
          </div>
          {closest.length > 0 && (
            <h3 className="small muted home-cm-h">Closest to Next Medal</h3>
          )}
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

      {dayOpen && (
        <Modal title={dayOpen} hideTitle onClose={() => setDayOpen(null)}>
          <DayPage
            key={dayOpen}
            date={dayOpen}
            S={t}
            update={update}
            notify={notify}
            onDate={setDayOpen}
          />
        </Modal>
      )}
    </div>
  );
}
