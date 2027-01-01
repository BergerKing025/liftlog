import { GSelect } from "../../components/PixelSelect.jsx";
import React, { useMemo, useState } from "react";
import {
  fmtHoldTimes,
  fmtNum,
  formatShortDate,
  nowISO,
  parseDate,
  today,
} from "../../lib/format.js";
import { ensureDraft } from "../../logic/draft.js";
import {
  allExerciseNames,
  fmtSets,
  fmtTimedSets,
  getExerciseConfig,
} from "../../logic/exercises.js";
import { computeBaselines } from "../../logic/medals.js";
import {
  fmtPace,
  makeRunSet,
  parseRunTime,
  runMinutes,
} from "../../logic/runs.js";
import { newId } from "../../logic/state.js";
import { Pencil, Trash2 } from "../../ui/icons.jsx";

// With `date`, edits just that day (used on a day page) and hides the
// day picker.
export function LogEditor({ S: t, update, notify, date }) {
  let a = today();
  let l = useMemo(
    () => [...new Set(t.log.map((x) => x.date))].sort().reverse(),
    [t.log],
  );
  let [o, u] = useState(date || l[0] || a);
  let i = () => [
    {
      r: "",
      w: "",
    },
    {
      r: "",
      w: "",
    },
    {
      r: "",
      w: "",
    },
  ];
  let [r, f] = useState("Leg Press");
  let [h, c] = useState(i());
  let [p, C] = useState(null);
  let [k, v] = useState(null);
  let [N, S] = useState(null);
  let w = allExerciseNames(t).concat("Run").sort();
  let b = (x) => x !== "Run" && getExerciseConfig(x, t).mode === "time";
  let L = t.log.filter((x) => x.date === o);
  let U = (x, T) =>
    x
      .map((E) => {
        let I = parseFloat(E.w);
        return {
          r: parseFloat(E.r),
          w: T && isNaN(I) ? 0 : I,
        };
      })
      .filter((E) => E.r > 0 && !isNaN(E.w));
  let F = (x) => {
    let T = parseRunTime(x[0].r);
    let E = parseFloat(x[0].w);
    return T > 0 && E > 0 ? [makeRunSet(E, T)] : [];
  };
  let z = (x) => {
    u(x);
    v(null);
    S(null);
    C(null);
  };
  let H = (x) => {
    v(x.id);
    C(null);
    S({
      date: x.date,
      ex: x.ex,
      sets:
        x.ex === "Run"
          ? [
              {
                r: fmtPace(runMinutes(x.sets[0])),
                w: String(x.sets[0].w),
              },
            ]
          : [
              ...x.sets.map((T) => ({
                r: String(T.r),
                w: String(T.w),
              })),
              ...Array(Math.max(0, 3 - x.sets.length))
                .fill(0)
                .map(() => ({
                  r: "",
                  w: "",
                })),
            ],
    });
  };
  let W = () => {
    v(null);
    S(null);
  };
  let $ = () => {
    let x = N.ex === "Run" ? F(N.sets) : U(N.sets, b(N.ex));
    if (!x.length || !N.date) {
      notify(
        N.ex === "Run"
          ? "Enter how long the run took and how far it was."
          : "Keep at least one set with reps and weight.",
      );
      return;
    }
    let T = k;
    let E = {
      date: N.date,
      ex: N.ex,
      sets: x,
      mt: nowISO(),
    };
    update((I) => {
      let Z = {
        ...I,
        log: I.log.map((ae) =>
          ae.id === T
            ? {
                ...ae,
                ...E,
              }
            : ae,
        ),
      };
      Z.baselines = computeBaselines(Z);
      return ensureDraft(Z);
    });
    W();
    notify("Entry updated.");
  };
  let d = () => {
    let x = r === "Run" ? F(h) : U(h, b(r));
    if (!x.length) {
      notify(
        r === "Run"
          ? "Enter how long the run took and how far it was."
          : "Add at least one set with reps and weight.",
      );
      return;
    }
    update((T) => {
      let E = {
        ...T,
        log: [
          ...T.log,
          {
            id: newId(),
            date: o,
            ex: r,
            sets: x,
            mt: nowISO(),
          },
        ],
      };
      E.baselines = computeBaselines(E);
      return ensureDraft(E);
    });
    c(i());
    notify("Entry added.");
  };
  let D = (x) => {
    if (p !== x) {
      C(x);
      return;
    }
    update((T) =>
      ensureDraft({
        ...T,
        log: T.log.filter((E) => E.id !== x),
        deleted: [
          ...(T.deleted || []),
          {
            id: x,
            at: nowISO(),
          },
        ],
      }),
    );
    C(null);
  };
  return (
    <React.Fragment>
      {!date && (
        <section className="card">
          <h2 className="disp">Pick a Day</h2>
          <label className="field">
            Day
            <input
              className="inp"
              type="date"
              value={o}
              onChange={(x) => {
                if (x.target.value) {
                  z(x.target.value);
                }
              }}
            />
          </label>
          {l.length > 0 && (
            <React.Fragment>
              <p className="small muted">Recent Days</p>
              <div className="pills">
                {l.slice(0, 8).map((x) => (
                  <button
                    key={x}
                    className={"pill" + (x === o ? " on" : "")}
                    aria-pressed={x === o}
                    onClick={() => z(x)}
                  >
                    {formatShortDate(x)}
                  </button>
                ))}
              </div>
            </React.Fragment>
          )}
        </section>
      )}
      <section className="card">
        <h2 className="disp">
          {date
            ? "Entries"
            : parseDate(o).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
        </h2>
        {L.length === 0 && (
          <p className="muted small">Nothing logged on this day.</p>
        )}
        {L.map((x) =>
          k === x.id && N ? (
            <div className="editbox" key={x.id}>
              <p className="small strong">Edit Entry</p>
              <label className="field">
                Date
                <input
                  className="inp"
                  type="date"
                  value={N.date}
                  onChange={(T) =>
                    S({
                      ...N,
                      date: T.target.value,
                    })
                  }
                />
              </label>
              <label className="field">
                Exercise
                <GSelect
                  className="inp"
                  value={N.ex}
                  onChange={(T) =>
                    S({
                      ...N,
                      ex: T.target.value,
                    })
                  }
                >
                  {w.map((T) => (
                    <option key={T}>{T}</option>
                  ))}
                </GSelect>
              </label>
              <div className="setgrid">
                <span />
                <span className="gh">
                  {N.ex === "Run"
                    ? "Time (mm:ss)"
                    : b(N.ex)
                      ? "Seconds"
                      : "Reps"}
                </span>
                <span className="gh">
                  {N.ex === "Run"
                    ? "Distance (mi)"
                    : b(N.ex)
                      ? "Extra lb (optional)"
                      : "Weight (lb)"}
                </span>
                {(N.ex === "Run" ? N.sets.slice(0, 1) : N.sets).map((T, E) => (
                  <React.Fragment key={E}>
                    <span className="setn muted">{E + 1}</span>
                    <input
                      className="inp"
                      inputMode={N.ex === "Run" ? "text" : "decimal"}
                      aria-label={`Edit set ${E + 1} ${N.ex === "Run" ? "time" : b(N.ex) ? "seconds" : "reps"}`}
                      value={T.r}
                      onChange={(I) =>
                        S({
                          ...N,
                          sets: N.sets.map((Z, ae) =>
                            ae === E
                              ? {
                                  ...Z,
                                  r: I.target.value,
                                }
                              : Z,
                          ),
                        })
                      }
                    />
                    <input
                      className="inp"
                      inputMode="decimal"
                      aria-label={`Edit set ${E + 1} ${N.ex === "Run" ? "distance" : b(N.ex) ? "extra weight" : "weight"}`}
                      value={T.w}
                      onChange={(I) =>
                        S({
                          ...N,
                          sets: N.sets.map((Z, ae) =>
                            ae === E
                              ? {
                                  ...Z,
                                  w: I.target.value,
                                }
                              : Z,
                          ),
                        })
                      }
                    />
                  </React.Fragment>
                ))}
              </div>
              {N.ex !== "Run" && (
                <button
                  className="link"
                  onClick={() =>
                    S({
                      ...N,
                      sets: [
                        ...N.sets,
                        {
                          r: "",
                          w: "",
                        },
                      ],
                    })
                  }
                >
                  Add a set
                </button>
              )}
              <div className="row">
                <button className="btn sm" onClick={$}>
                  Save Changes
                </button>
                <button className="btn sm ghost" onClick={W}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="logrow" key={x.id}>
              <div className="grow">
                <p className="small strong">{x.ex}</p>
                <p className="small muted">
                  {x.ex === "Run"
                    ? `${fmtNum(x.sets[0].w)} mi in ${fmtPace(runMinutes(x.sets[0]))}`
                    : b(x.ex)
                      ? fmtTimedSets(x.sets)
                      : fmtSets(x.sets)}
                </p>
              </div>
              <button
                className="link"
                onClick={() => H(x)}
                aria-label={"Edit " + x.ex}
              >
                <Pencil size={16} />
              </button>
              <button
                className={"link danger" + (p === x.id ? " confirm" : "")}
                onClick={() => D(x.id)}
                aria-label={"Delete " + x.ex}
              >
                {p === x.id ? "Tap to confirm" : <Trash2 size={16} />}
              </button>
            </div>
          ),
        )}
      </section>
      <section className="card">
        <h2 className="disp">Add an Entry</h2>
        <label className="field">
          Exercise
          <GSelect
            className="inp"
            value={r}
            onChange={(x) => f(x.target.value)}
          >
            {w.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </GSelect>
        </label>
        <div className="setgrid">
          <span />
          <span className="gh">
            {r === "Run" ? "Time (mm:ss)" : b(r) ? "Seconds" : "Reps"}
          </span>
          <span className="gh">
            {r === "Run"
              ? "Distance (mi)"
              : b(r)
                ? "Extra lb (optional)"
                : "Weight (lb)"}
          </span>
          {(r === "Run" ? h.slice(0, 1) : h).map((x, T) => (
            <React.Fragment key={T}>
              <span className="setn muted">{T + 1}</span>
              <input
                className="inp"
                inputMode={r === "Run" ? "text" : "decimal"}
                aria-label={`Set ${T + 1} ${r === "Run" ? "time" : b(r) ? "seconds" : "reps"}`}
                value={x.r}
                onChange={(E) =>
                  c(
                    h.map((I, Z) =>
                      Z === T
                        ? {
                            ...I,
                            r: E.target.value,
                          }
                        : I,
                    ),
                  )
                }
              />
              <input
                className="inp"
                inputMode="decimal"
                aria-label={`Set ${T + 1} ${r === "Run" ? "distance" : b(r) ? "extra weight" : "weight"}`}
                value={x.w}
                onChange={(E) =>
                  c(
                    h.map((I, Z) =>
                      Z === T
                        ? {
                            ...I,
                            w: E.target.value,
                          }
                        : I,
                    ),
                  )
                }
              />
            </React.Fragment>
          ))}
        </div>
        <button className="btn full" onClick={d}>
          Add entry
        </button>
      </section>
    </React.Fragment>
  );
}
