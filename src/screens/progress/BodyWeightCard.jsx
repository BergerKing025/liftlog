import React, { useMemo, useState } from "react";
import {
  addDays,
  fmtNum,
  fmtThousands,
  formatShortDate,
  niceTicks,
  nowISO,
  parseDate,
  today,
} from "../../lib/format.js";
import {
  monthlyWeightChange,
  strengthDirection,
  weightChangeOver,
  weightInsight,
  weightTrend,
} from "../../logic/bodyweight.js";
import { newId } from "../../logic/state.js";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "../../ui/charts.jsx";
import { Pencil, Trash2 } from "../../ui/icons.jsx";

export function BodyWeightCard({ S: t, update, notify, C: a }) {
  let l = today();
  let o = t.weights || [];
  let [u, i] = useState("12");
  let [r, f] = useState(l);
  let [h, c] = useState("");
  let [p, C] = useState(false);
  let [k, v] = useState(null);
  let [N, S] = useState("28");
  let [w, b] = useState(null);
  let [L, U] = useState({
    date: "",
    w: "",
  });
  let F = useMemo(() => weightTrend(o), [t.weights]);
  let z =
    u === "all" ? F : F.filter((j) => j.date >= addDays(l, -7 * Number(u)));
  let H = monthlyWeightChange(F);
  let W = useMemo(() => strengthDirection(t, l), [t.log]);
  let $ = F[F.length - 1];
  let d = z.flatMap((j) => [j.w, j.trend]);
  let D = d.length ? niceTicks(Math.min(...d), Math.max(...d), 1, 5) : [0, 1];
  let x = z.map((j) => ({
    d: formatShortDate(j.date),
    raw: j.w,
    trend: j.trend,
  }));
  let T = $ ? weightInsight(H, W, $.trend) : "";
  let E = () => {
    let j = parseFloat(h);
    if (!(j >= 50 && j <= 700) || !r) {
      notify("Enter a weight between 50 and 700 lb.");
      return;
    }
    update((X) => ({
      ...X,
      weights: [
        ...(X.weights || []).filter((ee) => ee.date !== r),
        {
          id: newId(),
          date: r,
          w: +j.toFixed(1),
          mt: nowISO(),
        },
      ],
      deleted: [
        ...(X.deleted || []),
        ...(X.weights || [])
          .filter((ee) => ee.date === r)
          .map((ee) => ({
            id: ee.id,
            at: nowISO(),
          })),
      ],
    }));
    c("");
    notify("Weigh-in saved.");
  };
  let I = (j) => {
    if (k !== j) {
      v(j);
      return;
    }
    update((X) => ({
      ...X,
      weights: (X.weights || []).filter((ee) => ee.id !== j),
      deleted: [
        ...(X.deleted || []),
        {
          id: j,
          at: nowISO(),
        },
      ],
    }));
    v(null);
  };
  let Z = (j) => {
    b(j.id);
    U({
      date: j.date,
      w: String(j.w),
    });
    v(null);
  };
  let ae = () => {
    let j = parseFloat(L.w);
    if (!(j >= 50 && j <= 700) || !/^\d{4}-\d{2}-\d{2}$/.test(L.date)) {
      notify("Enter a weight between 50 and 700 lb and a date.");
      return;
    }
    if (L.date > l) {
      notify("A weigh-in can't be in the future.");
      return;
    }
    if (o.some((X) => X.id !== w && X.date === L.date)) {
      notify(
        "You already have a weigh-in on that date. Edit or delete that one.",
      );
      return;
    }
    update((X) => ({
      ...X,
      weights: (X.weights || []).map((ee) =>
        ee.id === w
          ? {
              ...ee,
              date: L.date,
              w: +j.toFixed(1),
              mt: nowISO(),
            }
          : ee,
      ),
    }));
    b(null);
    notify("Weigh-in updated.");
  };
  let Q = [
    ["7", "1 week"],
    ["14", "2 weeks"],
    ["28", "4 weeks"],
    ["90", "3 months"],
    ["180", "6 months"],
    ["365", "1 year"],
    ["all", "All time"],
  ];
  let de = weightChangeOver(F, N === "all" ? null : Number(N));
  let be = [...F].reverse().slice(0, p ? void 0 : 6);
  return (
    <section className="card">
      <h2 className="disp">Bodyweight</h2>
      {F.length === 0 ? (
        <p className="muted small">No weigh-ins yet. Add one below.</p>
      ) : (
        <React.Fragment>
          <div className="stats">
            <div className="stat">
              <span className="disp stat-n">{fmtNum($.w)}</span>
              <span className="small muted">Most Recent (lb)</span>
            </div>
            <div className="stat">
              <span className="disp stat-n">{fmtNum($.trend)}</span>
              <span className="small muted">Trend (lb)</span>
            </div>
            <div className="stat">
              <span className="disp stat-n">
                {H ? (H.delta > 0 ? "+" : "") + fmtNum(H.delta) : "-"}
              </span>
              <span className="small muted">
                {H
                  ? H.days >= 28
                    ? "Last 4 Weeks"
                    : `Last ${H.days} Days`
                  : "Need 2 Weeks"}
              </span>
            </div>
          </div>
          <div className="wchange">
            <label className="field">
              Change over
              <select
                className="inp"
                value={N}
                onChange={(j) => S(j.target.value)}
              >
                {Q.map(([j, X]) => (
                  <option key={j} value={j}>
                    {X}
                  </option>
                ))}
              </select>
            </label>
            {de ? (
              <React.Fragment>
                <p className="wchg">
                  <span className="strong">
                    {de.delta > 0
                      ? "Gained"
                      : de.delta < 0
                        ? "Lost"
                        : "No change"}
                  </span>{" "}
                  <span className="disp wchg-n">
                    {de.delta === 0 ? "0" : fmtNum(Math.abs(de.delta))}
                    {" lb"}
                  </span>
                </p>
                <p className="small muted">
                  {"Trend "}
                  {fmtNum(de.from)}
                  {" to "}
                  {fmtNum(de.to)}
                  {" lb"}
                  {de.partial
                    ? `, since your first weigh-in (${formatShortDate(de.since)}, ${de.days} days)`
                    : ""}
                  {
                    ". Based on your trend, so one heavy or light day doesn't swing it."
                  }
                </p>
              </React.Fragment>
            ) : (
              <p className="small muted">
                Add another weigh-in to see a change.
              </p>
            )}
          </div>
          {T && <p className="small strong verdict">{T}</p>}
          <div className="seg" role="group" aria-label="Chart range">
            {[
              ["4", "4 Weeks"],
              ["12", "12 Weeks"],
              ["all", "All"],
            ].map(([j, X]) => (
              <button
                key={j}
                className={"segb" + (u === j ? " on" : "")}
                aria-pressed={u === j}
                onClick={() => i(j)}
              >
                {X}
              </button>
            ))}
          </div>
          {x.length > 0 ? (
            <div
              style={{
                width: "100%",
                height: 200,
              }}
            >
              <ResponsiveContainer>
                <LineChart
                  data={x}
                  margin={{
                    top: 10,
                    right: 12,
                    bottom: 0,
                    left: -4,
                  }}
                >
                  <CartesianGrid stroke={a.grid} vertical={false} />
                  <XAxis
                    dataKey="d"
                    tick={{
                      fontSize: 11,
                      fill: a.tick,
                    }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    ticks={D}
                    domain={[D[0], D[D.length - 1]]}
                    tickFormatter={(j) => fmtThousands(j)}
                    tick={{
                      fontSize: 11,
                      fill: a.tick,
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="raw"
                    name="Weigh-in"
                    stroke="none"
                    dot={{
                      r: 3.5,
                      fill: a.dot,
                    }}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="trend"
                    name="Trend"
                    stroke={a.line}
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="muted small">No weigh-ins in this range.</p>
          )}
          <p className="muted small">
            Dots are weigh-ins. The line is your 7-day average.
          </p>
        </React.Fragment>
      )}
      <div
        className="run-fields"
        style={{
          marginTop: 10,
        }}
      >
        <label className="field grow">
          Date
          <input
            className="inp"
            type="date"
            value={r}
            onChange={(j) => f(j.target.value)}
          />
        </label>
        <label className="field grow">
          Weight (lb)
          <input
            className="inp"
            inputMode="decimal"
            value={h}
            onChange={(j) => c(j.target.value)}
          />
        </label>
      </div>
      <button className="btn full" onClick={E}>
        Save Weigh-In
      </button>
      {F.length > 0 && (
        <React.Fragment>
          <h3 className="disp tbl-h">
            Weigh-Ins ({F.length}
            {")"}
          </h3>
          {be.map((j) =>
            w === j.id ? (
              <div className="logrow editw" key={j.id}>
                <div className="grow">
                  <div className="run-fields">
                    <label className="field grow">
                      Date
                      <input
                        className="inp"
                        type="date"
                        value={L.date}
                        max={l}
                        onChange={(X) =>
                          U({
                            ...L,
                            date: X.target.value,
                          })
                        }
                      />
                    </label>
                    <label className="field grow">
                      Weight (lb)
                      <input
                        className="inp"
                        inputMode="decimal"
                        value={L.w}
                        onChange={(X) =>
                          U({
                            ...L,
                            w: X.target.value,
                          })
                        }
                      />
                    </label>
                  </div>
                  <div
                    className="row"
                    style={{
                      marginTop: 6,
                    }}
                  >
                    <button className="btn sm" onClick={ae}>
                      Save
                    </button>
                    <button className="btn sm ghost" onClick={() => b(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="logrow" key={j.id}>
                <div className="grow">
                  <p className="small strong">
                    {fmtNum(j.w)}
                    {" lb"}
                  </p>
                  <p className="small muted">
                    {parseDate(j.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                    {", trend "}
                    {fmtNum(j.trend)}
                  </p>
                </div>
                <button
                  className="link"
                  onClick={() => Z(j)}
                  aria-label={"Edit weigh-in from " + formatShortDate(j.date)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className={"link danger" + (k === j.id ? " confirm" : "")}
                  onClick={() => I(j.id)}
                  aria-label={"Delete weigh-in from " + formatShortDate(j.date)}
                >
                  {k === j.id ? "Tap to confirm" : <Trash2 size={16} />}
                </button>
              </div>
            ),
          )}
          {F.length > 6 && (
            <button className="btn ghost sm" onClick={() => C(!p)}>
              {p ? "Show Fewer" : `Show All ${F.length}`}
            </button>
          )}
        </React.Fragment>
      )}
    </section>
  );
}
