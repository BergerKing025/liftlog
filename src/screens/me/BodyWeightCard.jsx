import {
  GBA_GRID,
  GBA_TICK,
  GBA_TREND,
  SquareDot,
} from "../../ui/gbaChart.jsx";
import { Modal } from "../../components/Modal.jsx";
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
  addWeighIn,
  weightChangeOver,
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
import { Pencil, Plus, Trash2 } from "../../ui/icons.jsx";

export function BodyWeightCard({ S: t, update, notify, C: a, hideAdd }) {
  let desk = t.settings.layout === "desktop";
  let l = today();
  let o = t.weights || [];
  let [u, i] = useState("28");
  let [r, f] = useState(l);
  let [h, c] = useState("");
  let [addOpen, setAddOpen] = useState(false);
  let [listOpen, setListOpen] = useState(false);
  let [k, v] = useState(null);
  let [w, b] = useState(null);
  let [L, U] = useState({
    date: "",
    w: "",
  });
  let F = useMemo(() => weightTrend(o), [t.weights]);
  let z = u === "all" ? F : F.filter((j) => j.date >= addDays(l, -Number(u)));
  let $ = F[F.length - 1];
  let d = z.flatMap((j) => [j.w, j.trend]);
  let D = d.length ? niceTicks(Math.min(...d), Math.max(...d), 1, 5) : [0, 1];
  let x = z.map((j) => ({
    d: formatShortDate(j.date),
    raw: j.w,
    trend: j.trend,
  }));
  let E = () => {
    let j = parseFloat(h);
    if (!(j >= 50 && j <= 700) || !r) {
      notify("Enter a weight between 50 and 700 lb.");
      return;
    }
    update((X) => addWeighIn(X, r, j));
    c("");
    setAddOpen(false);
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
  let PERIODS = [
    ["28", "4W"],
    ["84", "12W"],
    ["182", "6M"],
    ["365", "1Y"],
    ["all", "All"],
  ];
  let de = weightChangeOver(F, u === "all" ? null : Number(u));
  let be = [...F].reverse();
  return (
    <section className="card">
      <div className="card-head">
        <h2 className="disp graph-h">Weight</h2>
        {!hideAdd && (
          <button
            className={"plusbtn" + (addOpen ? " open" : "")}
            aria-label={addOpen ? "Close weigh-in form" : "Add weigh-in"}
            aria-expanded={addOpen}
            onClick={() => setAddOpen(!addOpen)}
          >
            <Plus size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      {addOpen && !desk && (
        <React.Fragment>
          <div
            className="run-fields"
            style={{
              marginTop: 2,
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
                autoFocus={desk}
                onChange={(j) => c(j.target.value)}
                onKeyDown={(j) => j.key === "Enter" && E()}
              />
            </label>
          </div>
          <button className="btn full" onClick={E} style={{ marginBottom: 14 }}>
            Save Weigh-In
          </button>
        </React.Fragment>
      )}
      {addOpen && desk && (
        <Modal title="Add Weigh-In" onClose={() => setAddOpen(false)}>
          <React.Fragment>
            <div
              className="run-fields"
              style={{
                marginTop: 2,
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
            <button
              className="btn full"
              onClick={E}
              style={{ marginBottom: 14 }}
            >
              Save Weigh-In
            </button>
          </React.Fragment>
        </Modal>
      )}
      {F.length === 0 ? (
        <p className="muted small">No weigh-ins yet.</p>
      ) : (
        <React.Fragment>
          <div className={"stats" + (de ? "" : " two")}>
            <div className="stat">
              <span className="disp stat-n">
                {fmtNum($.w)}
                <span className="stat-unit">lb</span>
              </span>
              <span className="small muted">Most Recent</span>
            </div>
            <div className="stat">
              <span className="disp stat-n">
                {fmtNum($.trend)}
                <span className="stat-unit">lb</span>
              </span>
              <span className="small muted">Trend</span>
            </div>
            {de && (
              <div className="stat">
                <span className="disp stat-n">
                  {de.delta > 0 ? "+" : de.delta < 0 ? "\u2212" : ""}
                  {fmtNum(Math.abs(de.delta))}
                  <span className="stat-unit">lb</span>
                </span>
                <span className="small muted">
                  {"Change, " + PERIODS.find((p) => p[0] === u)[1]}
                </span>
              </div>
            )}
          </div>
          <div className="seg" role="group" aria-label="Time period">
            {PERIODS.map(([j, X]) => (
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
                height: 170,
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
                  <CartesianGrid {...GBA_GRID} vertical={false} />
                  <XAxis
                    dataKey="d"
                    tick={GBA_TICK}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    ticks={D}
                    domain={[D[0], D[D.length - 1]]}
                    tickFormatter={(j) => fmtThousands(j)}
                    tick={GBA_TICK}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="raw"
                    name="Weigh-in"
                    stroke="none"
                    dot={{ r: 4, fill: "#8FA0B8" }}
                    isAnimationActive={false}
                  />
                  <Line
                    {...GBA_TREND}
                    dataKey="trend"
                    name="Trend"

                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="muted small">No weigh-ins in this range.</p>
          )}
        </React.Fragment>
      )}
      <div className="row wbtns">
        {F.length > 0 && (
          <button
            className={"btn ghost full" + (listOpen ? " on" : "")}
            aria-expanded={listOpen}
            onClick={() => setListOpen(!listOpen)}
          >
            {listOpen && !desk ? "Hide Data" : "See Data"}
          </button>
        )}
      </div>
      {listOpen && F.length > 0 && !desk && (
        <React.Fragment>
          <h3 className="disp tbl-h">
            Weigh-Ins ({F.length}
            {")"}
          </h3>
          <div className="wl-head" aria-hidden="true">
            <span>DATE</span>
            <span>WEIGHT</span>
            <span>CHANGE</span>
            <span />
          </div>
          {be.map((j, ji) =>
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
              <div className="wl-row" key={j.id}>
                <span className="wl-date">
                  {parseDate(j.date)
                    .toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      ...(j.date.slice(0, 4) === l.slice(0, 4)
                        ? {}
                        : { year: "2-digit" }),
                    })
                    .toUpperCase()}
                </span>
                <span className="wl-w">
                  {fmtNum(j.w)}
                  <small> lb</small>
                </span>
                {(() => {
                  let prev = be[ji + 1];
                  if (!prev) return <span className="wl-ch">–</span>;
                  let d = Math.round((j.w - prev.w) * 10) / 10;
                  return (
                    <span
                      className={
                        "wl-ch" + (d > 0 ? " up" : d < 0 ? " down" : "")
                      }
                      aria-label={
                        d === 0
                          ? "No change"
                          : (d > 0 ? "Up " : "Down ") +
                            fmtNum(Math.abs(d)) +
                            " lb"
                      }
                    >
                      {d === 0
                        ? "="
                        : (d > 0 ? "▲ " : "▼ ") + fmtNum(Math.abs(d))}
                    </span>
                  );
                })()}
                <span className="wl-act">
                  <button
                    className="wl-btn"
                    onClick={() => Z(j)}
                    aria-label={"Edit weigh-in from " + formatShortDate(j.date)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    className={"wl-btn danger" + (k === j.id ? " confirm" : "")}
                    onClick={() => I(j.id)}
                    aria-label={
                      "Delete weigh-in from " + formatShortDate(j.date)
                    }
                  >
                    {k === j.id ? "SURE?" : <Trash2 size={15} />}
                  </button>
                </span>
              </div>
            ),
          )}
        </React.Fragment>
      )}
      {listOpen && F.length > 0 && desk && (
        <Modal
          title={`Weigh-Ins (${F.length})`}
          onClose={() => setListOpen(false)}
        >
          <table className="wtbl">
            <thead>
              <tr>
                <th>Date</th>
                <th className="num">Weight</th>
                <th className="num">Trend</th>
                <th className="num">Change</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {be.map((j, i) => {
                if (w === j.id)
                  return (
                    <tr key={j.id}>
                      <td colSpan={5}>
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
                              <button
                                className="btn sm ghost"
                                onClick={() => b(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                let prev = be[i + 1];
                let ch = prev ? j.w - prev.w : null;
                return (
                  <tr key={j.id}>
                    <td>
                      {parseDate(j.date).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        ...(j.date.slice(0, 4) === l.slice(0, 4)
                          ? {}
                          : { year: "numeric" }),
                      })}
                    </td>
                    <td className="num strong">{fmtNum(j.w) + " lb"}</td>
                    <td className="num muted">{fmtNum(j.trend)}</td>
                    <td className="num muted">
                      {ch == null
                        ? "\u2013"
                        : (ch > 0 ? "+" : ch < 0 ? "\u2212" : "") +
                          Math.abs(ch).toFixed(1)}
                    </td>
                    <td className="acts">
                      <button
                        className="link"
                        onClick={() => Z(j)}
                        aria-label={
                          "Edit weigh-in from " + formatShortDate(j.date)
                        }
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className={
                          "link danger" + (k === j.id ? " confirm" : "")
                        }
                        onClick={() => I(j.id)}
                        aria-label={
                          "Delete weigh-in from " + formatShortDate(j.date)
                        }
                      >
                        {k === j.id ? "Confirm" : <Trash2 size={16} />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Modal>
      )}
    </section>
  );
}
