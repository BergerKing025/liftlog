import React, { useEffect, useMemo, useRef, useState } from "react";
import { addDays, today } from "../../lib/format.js";
import { stepGoalOf, useAllSteps } from "../../logic/health.js";
import { vacationDays, weekStartDay } from "../../logic/schedule.js";
import { ChevronLeft, ChevronRight } from "../../ui/icons.jsx";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dt = (d) => new Date(d + "T12:00:00");
const dow = (d) => dt(d).getDay();

// A year of days drawn the way the calendar draws them: trained, ran, both,
// vacation, rest. Hover shows the day; click opens it.
export function ActivityYear({ S: t, onDay }) {
  let n = today();
  let steps = useAllSteps(t.uid);
  let stepGoal = stepGoalOf(t);
  let ws = weekStartDay(t);
  let firstYear = useMemo(() => {
    let ds = t.log.map((e) => e.date).sort();
    return ds.length ? +ds[0].slice(0, 4) : +n.slice(0, 4);
  }, [t.log]);
  // Ranges, oldest first: each calendar year that has data, then Past Year.
  let ranges = [];
  for (let y = firstYear; y <= +n.slice(0, 4); y++) ranges.push(String(y));
  ranges.push("past");
  let [ri, setRi] = useState(ranges.length - 1);
  let range = ranges[Math.min(ri, ranges.length - 1)];
  let [hover, setHover] = useState(null);
  // Month highlight: hover a month label, or click it to keep it.
  let [hovMonth, setHovMonth] = useState(null);
  let [pinMonth, setPinMonth] = useState(null);
  let month = hovMonth || pinMonth;
  // In a narrow slot, show only the most recent weeks that fit at a
  // readable size instead of shrinking a whole year.
  let rootRef = useRef(null);
  let [fit, setFit] = useState(53);
  useEffect(() => {
    let el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let ro = new ResizeObserver(([e]) => {
      let w = e.contentRect.width - 42;
      setFit(Math.max(8, Math.min(53, Math.floor((w + 3) / 15))));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!pinMonth) return;
    let off = (ev) => {
      if (!ev.target.closest || !ev.target.closest(".act-mon"))
        setPinMonth(null);
    };
    document.addEventListener("click", off);
    return () => document.removeEventListener("click", off);
  }, [pinMonth]);

  let info = useMemo(() => {
    let m = {};
    let rtOf = {};
    (t.workouts || []).forEach((w) => {
      if (w.day) rtOf[w.date] = w.day;
    });
    t.log.forEach((e) => {
      let d = (m[e.date] = m[e.date] || { lift: false, run: 0, rt: "" });
      if (e.ex === "Run") d.run += (e.sets[0] && e.sets[0].w) || 0;
      else {
        d.lift = true;
        if (e.rt && !d.rt) d.rt = e.rt;
      }
    });
    Object.keys(m).forEach((d) => {
      if (!m[d].rt) m[d].rt = rtOf[d] || "";
    });
    let w = {};
    (t.weights || []).forEach((x) => {
      w[x.date] = x.w;
    });
    return { days: m, weights: w, vac: vacationDays(t) };
  }, [t.log, t.workouts, t.weights, t.vacations]);

  // First and last day shown, padded out to whole weeks.
  let start, end, inRange;
  if (range === "past") {
    end = n;
    while (dow(end) !== (ws + 6) % 7) end = addDays(end, 1);
    start = addDays(end, -53 * 7 + 1);
    inRange = () => true;
  } else {
    let a = range + "-01-01";
    let b = range + "-12-31";
    start = a;
    while (dow(start) !== ws) start = addDays(start, -1);
    end = b;
    while (dow(end) !== (ws + 6) % 7) end = addDays(end, 1);
    inRange = (d) => d >= a && d <= b;
  }
  let trimmed = false;
  if (Math.round((dt(end) - dt(start)) / 864e5 / 7) + 1 > fit) {
    let last = range === "past" || end <= n ? end : n;
    while (dow(last) !== (ws + 6) % 7) last = addDays(last, 1);
    end = last;
    start = addDays(end, -fit * 7 + 1);
    trimmed = true;
  }

  let cells = [];
  let months = [];
  let col = -1;
  let lastMonth = -1;
  let totals = { w: 0, r: 0, v: 0 };
  let byMonth = {};
  for (let d = start; d <= end; d = addDays(d, 1)) {
    if (dow(d) === ws) {
      col++;
      // Label a month on the first week that starts inside it.
      let mo = dt(d).getMonth();
      if (mo !== lastMonth && inRange(d)) {
        months.push({ col, label: MONTHS[mo], ym: d.slice(0, 7) });
        lastMonth = mo;
      }
    }
    let x = info.days[d];
    let kind = "";
    if (!inRange(d) || (range === "past" && d > n)) kind = "out";
    else if (d > n) kind = "future";
    else if (x && x.lift && x.run) kind = "both";
    else if (x && x.lift) kind = "lift";
    else if (x && x.run) kind = "run";
    else if (info.vac.has(d)) kind = "vac";
    if (kind === "lift" || kind === "both") totals.w++;
    if (kind === "run" || kind === "both") totals.r++;
    if (kind === "vac") totals.v++;
    if (kind !== "out" && kind !== "future") {
      let b = (byMonth[d.slice(0, 7)] = byMonth[d.slice(0, 7)] || {
        w: 0,
        r: 0,
        v: 0,
        s: 0,
      });
      if (kind === "lift" || kind === "both") b.w++;
      if (kind === "run" || kind === "both") b.r++;
      if (kind === "vac") b.v++;
      if ((steps[d] || 0) >= stepGoal) b.s++;
    }
    cells.push({
      d,
      kind,
      step: kind !== "out" && (steps[d] || 0) >= stepGoal,
    });
  }
  let cols = col + 1;

  let label =
    range === "past"
      ? trimmed
        ? `Past ${cols} Weeks`
        : "Past Year"
      : trimmed
        ? `${MONTHS[dt(start < range + "-01-01" ? range + "-01-01" : start).getMonth()]}–${MONTHS[dt(end > range + "-12-31" ? range + "-12-31" : end).getMonth()]} ${range}`
        : range;
  let h = hover && info.days[hover];
  let fmtDate = (d) =>
    `${DOW[dow(d)]}, ${MONTHS[dt(d).getMonth()]} ${dt(d).getDate()}, ${d.slice(0, 4)}`;

  return (
    <section className="card act" ref={rootRef}>
      <div className="act-head">
        <h2 className="disp">Activity</h2>
        <div className="act-nav">
          <button
            className="iconbtn sm"
            aria-label="Earlier"
            disabled={ri === 0}
            onClick={() => setRi(ri - 1)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span className="act-range">{label}</span>
          <button
            className="iconbtn sm"
            aria-label="Later"
            disabled={ri >= ranges.length - 1}
            onClick={() => setRi(ri + 1)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="act-grid" style={{ "--cols": cols }}>
        <div className="act-months">
          {months
            .filter((m, i) => !months[i + 1] || months[i + 1].col - m.col >= 2)
            .map((m) => (
              <button
                key={m.col + m.label}
                className={"act-mon" + (month === m.ym ? " on" : "")}
                style={{ left: `calc(${m.col} * 100% / ${cols})` }}
                aria-pressed={pinMonth === m.ym}
                onMouseEnter={() => setHovMonth(m.ym)}
                onMouseLeave={() => setHovMonth(null)}
                onClick={() => setPinMonth(pinMonth === m.ym ? null : m.ym)}
              >
                {m.label}
              </button>
            ))}
        </div>
        <div className="act-dows" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            let k = (ws + i) % 7;
            return <span key={i}>{k % 2 === 1 ? DOW[k] : ""}</span>;
          })}
        </div>
        <div
          className="act-cells"
          onMouseLeave={() => setHover(null)}
          role="group"
          aria-label={`Activity, ${label}`}
        >
          {cells.map((c) =>
            c.kind === "out" || c.kind === "future" ? (
              <span
                key={c.d}
                className={
                  "act-c " +
                  c.kind +
                  (c.kind === "future" && month === c.d.slice(0, 7)
                    ? " inmon"
                    : "")
                }
              />
            ) : (
              <button
                key={c.d}
                className={
                  "act-c" +
                  (c.kind ? " " + c.kind : "") +
                  (c.step ? " stepgoal" : "") +
                  (hover === c.d ? " hov" : "") +
                  (month === c.d.slice(0, 7) ? " inmon" : "")
                }
                aria-label={fmtDate(c.d)}
                onMouseEnter={() => setHover(c.d)}
                onFocus={() => setHover(c.d)}
                onClick={() => onDay && onDay(c.d)}
              />
            ),
          )}
        </div>
      </div>
      <div className="act-foot">
        {hover ? (
          <React.Fragment>
            <span className="act-t">{fmtDate(hover)}</span>
            <span className="act-f1">
              <b>
                {h && h.lift
                  ? h.rt || "Workout"
                  : info.vac.has(hover)
                    ? "Vacation"
                    : "Rest day"}
              </b>
            </span>
            <span className="act-f2">
              Run <b>{h && h.run ? `${+h.run.toFixed(2)} mi` : "–"}</b>
            </span>
            <span className="act-f3">
              Steps{" "}
              <b>
                {steps[hover] != null
                  ? steps[hover].toLocaleString("en-US")
                  : "–"}
              </b>
            </span>
            <span className="act-f4">
              Weight{" "}
              <b>
                {info.weights[hover] != null
                  ? `${info.weights[hover]} lb`
                  : "–"}
              </b>
            </span>
          </React.Fragment>
        ) : month ? (
          <React.Fragment>
            <span className="act-t">
              {`${MONTHS[+month.slice(5) - 1]} ${month.slice(0, 4)}`}
            </span>
            <span className="act-f1">
              Workouts <b>{(byMonth[month] || {}).w || 0}</b>
            </span>
            <span className="act-f2">
              Runs <b>{(byMonth[month] || {}).r || 0}</b>
            </span>
            <span className="act-f3">
              Step goal <b>{(byMonth[month] || {}).s || 0}</b>
            </span>
            <span className="act-f4">
              Vacation <b>{(byMonth[month] || {}).v || 0}</b>
            </span>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <span className="act-t">{label}</span>
            <span className="act-f1">
              Workouts <b>{totals.w}</b>
            </span>
            <span className="act-f2">
              Runs <b>{totals.r}</b>
            </span>
            <span className="act-f3">
              Vacation days <b>{totals.v}</b>
            </span>
          </React.Fragment>
        )}
        <span className="act-legend" aria-hidden="true">
          <span>
            <i className="act-c lift" /> Trained
          </span>
          <span>
            <i className="act-c run" /> Run
          </span>
          <span>
            <i className="act-c both" /> Run + Trained
          </span>
          <span>
            <i className="act-c vac" /> Vacation
          </span>
          <span>
            <i className="act-stepkey" />{" "}
            {`${stepGoal.toLocaleString("en-US")}+ steps`}
          </span>
        </span>
      </div>
    </section>
  );
}
