import React, { useMemo, useState } from "react";
import { Modal } from "../../components/Modal.jsx";
import { DayPage } from "../day/DayPage.jsx";
import { MEDAL_TIERS } from "../../constants.js";
import { NAMES, iconFor } from "../../components/MedalBadges.jsx";
import { WorkoutCalendar } from "../log/WorkoutCalendar.jsx";
import { useAllSteps } from "../../logic/health.js";
import { ActivityYear } from "./ActivityYear.jsx";
import { describePR, personalBest } from "../../logic/records.js";
import { MeScreen } from "../me/MeScreen.jsx";
import { BodyWeightCard } from "../me/BodyWeightCard.jsx";
import { StepsCard } from "../me/StepsCard.jsx";
import { chartColors } from "../../styles/theme.js";
import { RotateCcw, Pencil } from "../../ui/icons.jsx";
import { Dashboard, DEFAULT_DASH, normalizeDash } from "./Dashboard.jsx";

import {
  addDays,
  fmtNum,
  fmtThousands,
  formatShortDate,
  today,
} from "../../lib/format.js";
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

function GoalHero({ goal, streak, month, vacWeek }) {
  let wk = (x) => `${x} ${x === 1 ? "wk" : "wks"}`;
  let have = streak.thisCount;
  let pct = Math.min(1, have / goal) * 100;
  let hit = have >= goal;
  return (
    <div className="home-hero">
      <div
        className={
          "home-ring" + (hit ? " hit" : "") + (vacWeek && !hit ? " vac" : "")
        }
        style={{ "--p": pct + "%" }}
        role="img"
        aria-label={
          `${have} of ${goal} workouts this week` +
          (vacWeek ? ". Vacation week, streak is safe." : "")
        }
        title={vacWeek ? "Vacation week. Your streak is safe." : undefined}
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
  let vac = useMemo(() => vacationDays(t), [t.vacations]);
  let totals = (m) => {
    let o = { w: new Set(), sets: 0, runs: 0, mi: 0, vac: 0, st: 0, sd: 0 };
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
        o.st += steps[d];
      }
    }
    o.w = o.w.size;
    return o;
  };
  let cur = useMemo(() => totals(month), [month, t.log, steps, vac, n]);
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
        {tile("Workouts", cur.w)}
        {tile("Sets", fmtNum(cur.sets))}
        {tile(
          "Distance",
          <React.Fragment>
            {+cur.mi.toFixed(1)}
            <span className="stat-unit">mi</span>
          </React.Fragment>,
        )}
        {tile("Steps", cur.sd ? fmtThousands(Math.round(cur.st)) : "\u2013")}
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
    // Start at the first month with a workout.
    let first = Object.keys(days).sort()[0];
    let i = first ? out.findIndex((d) => d.ym >= first) : -1;
    return i < 0 ? out.slice(-1) : out.slice(i);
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
    .slice(0, 5);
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
  // New heaviest weights, and more reps than ever at a weight (or longer
  // holds), newest first.
  let records = useMemo(() => {
    let out = [];
    names.forEach((x) => {
      if (x === "Run") return;
      let timed = getExerciseConfig(x, t).mode === "time";
      let list = entriesFor(t.log, x);
      list.forEach((e, i) => {
        if (!i) return;
        let pr = personalBest(list.slice(0, i), e, timed);
        if (pr && pr.type !== "volume" && pr.type !== "time")
          out.push({ ex: x, date: e.date, pr });
      });
    });
    // Newest record per exercise only.
    let seen = new Set();
    return out
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .filter((r) => !seen.has(r.ex) && seen.add(r.ex))
      .slice(0, 10);
  }, [t.log, names, t.custom, t.overrides]);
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
  // While customizing, changes go to a draft; Save keeps them, Cancel drops them.
  let [dashDraft, setDashDraft] = useState(null);
  let editing = dashDraft !== null;
  let dash = useMemo(
    () => normalizeDash(t.settings.dashboard),
    [t.settings.dashboard],
  );
  let setDash = (rows) =>
    update((s) => ({ ...s, settings: { ...s.settings, dashboard: rows } }));
  let widget = {
    weight: () => (
      <BodyWeightCard
        S={t}
        update={update}
        notify={notify}
        C={chartColors(dark)}
        hideAdd={false}
      />
    ),
    steps: () => <StepsCard S={t} />,
    calendar: () => (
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
    ),
    activity: () => <ActivityYear S={t} onDay={setDayOpen} />,
    fatigue: () => <MeScreen {...me} part="fatigue" />,
    medals: () => (
      <section className="card home-closest">
        <h2 className="disp">Medals</h2>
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
                      : m.reps
                        ? "Most Reps in a Set"
                        : "Max Weight"
                    : NAMES[m.cat](m.name === "Run", m.timed, m.reps)}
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
    ),
    records: () => (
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
                <span className="muted">{` · ${describePR(r.pr)}`}</span>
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
    ),
  };
  return (
    <div className="home">
      <h1 className="sr-only">Dashboard</h1>
      <MeScreen
        {...me}
        part="head"
        headAction={
          <GoalHero
            vacWeek={[0, 1, 2, 3, 4, 5, 6].some((i) =>
              vacationDays(t).has(addDays(weekStartOf(n, weekStartDay(t)), i)),
            )}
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
      {editing && (
        <div className="dash-edit-head">
          <div>
            <h2 className="disp">Customize your Dashboard</h2>
            <p className="muted">
              Add, remove and rearrange widgets. Drag a widget onto another slot
              to swap them.
            </p>
          </div>
          <div className="dash-edit-acts">
            <button
              className="btn ghost"
              onClick={() => setDashDraft(DEFAULT_DASH())}
            >
              <RotateCcw size={16} aria-hidden="true" /> Restore to Default
            </button>
            <button className="btn ghost" onClick={() => setDashDraft(null)}>
              Cancel
            </button>
            <button
              className="btn"
              onClick={() => {
                setDash(dashDraft);
                setDashDraft(null);
              }}
            >
              Save
            </button>
          </div>
        </div>
      )}
      <Dashboard
        rows={editing ? dashDraft : dash}
        setRows={setDashDraft}
        editing={editing}
        render={(id) => widget[id] && widget[id]()}
      />
      {!editing && (
        <button className="dash-custom" onClick={() => setDashDraft(dash)}>
          <Pencil size={14} aria-hidden="true" /> Customize Dashboard
        </button>
      )}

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
