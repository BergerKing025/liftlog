import React from "react";
import { useEffect, useMemo, useState } from "react";
import { hrefFor } from "../../lib/router.js";
import { TypeChip } from "../kaiju/KaijuArt.jsx";
import { fmtNum, formatShortDate, nowISO, today } from "../../lib/format.js";
import {
  achievementToast,
  checkAchievements,
} from "../../logic/achievements.js";
import { entriesFor } from "../../logic/exercises.js";
import { computeBaselines } from "../../logic/medals.js";
import { applyWorkout, displayName, speciesOf } from "../../logic/kaiju.js";
import {
  fmtPace,
  hitsDistanceGoal,
  hitsTimeGoal,
  makeRunSet,
  parseRunTime,
  runMinutes,
  runsThisWeek,
  suggestRun,
} from "../../logic/runs.js";
import { newId } from "../../logic/state.js";
import { X as XIcon } from "../../ui/icons.jsx";

// The run at the end of a workout. It has its own Log Run button, so a run
// can be saved on its own. `onTyped` says whether one is typed in but not
// saved; `onRemove` is set when it was added from the exercise menu.
export function RunCard({ S: t, update, notify, onTyped, onRemove }) {
  let a = today();
  let l = useMemo(() => suggestRun(t, a), [t.log]);
  let [i, r] = useState("");
  let [f, h] = useState("");
  useEffect(() => {
    if (onTyped) onTyped(!!(i.trim() || f.trim()));
    return () => onTyped && onTyped(false);
  }, [i, f]);
  let c = parseFloat(i);
  let p = parseRunTime(f);
  let C = c > 0 && p > 0 ? fmtPace(p / c) : "";
  let k = entriesFor(t.log, "Run").slice(-1)[0];
  let v = t.runGoals || {};
  let N = entriesFor(t.log, "Run");
  let S = runsThisWeek(t, a);
  let w = N.length ? Math.max(...N.map((z) => z.sets[0].w)) : 0;
  let b =
    v.tDist > 0
      ? N.filter(
          (z) => z.sets[0].w >= v.tDist && runMinutes(z.sets[0]) > 0,
        ).map((z) => runMinutes(z.sets[0]) / z.sets[0].w)
      : [];
  let L = b.length ? Math.min(...b) : 0;
  let U = [
    v.wRuns > 0 &&
      `${S.runs} of ${fmtNum(v.wRuns)} ${v.wRuns === 1 ? "run" : "runs"}`,
    v.wMiles > 0 && `${fmtNum(S.miles)} of ${fmtNum(v.wMiles)} mi`,
  ].filter(Boolean);
  let F = () => {
    if (!(c > 0) || !(p > 0)) {
      notify("Enter how far you ran and how long it took.");
      return;
    }
    let z = entriesFor(t.log, "Run");
    let H = makeRunSet(c, p);
    let W = [];
    if (hitsTimeGoal(v, H) && !z.some((x) => hitsTimeGoal(v, x.sets[0]))) {
      W.push(`Time goal hit: ${fmtNum(c)} mi in ${fmtPace(p)}.`);
    }
    if (
      hitsDistanceGoal(v, H) &&
      !z.some((x) => hitsDistanceGoal(v, x.sets[0]))
    ) {
      W.push(`Distance goal reached: ${fmtNum(c)} mi.`);
    }
    if (v.wRuns > 0 && S.runs < v.wRuns && S.runs + 1 >= v.wRuns) {
      W.push("Weekly run goal reached.");
    }
    if (v.wMiles > 0 && S.miles < v.wMiles && S.miles + c >= v.wMiles) {
      W.push("Weekly mileage goal reached.");
    }
    let $ = W.length ? W.join(" ") : "Run logged.";
    if (!W.length && z.length) {
      let x = (T) => {
        let E = T.sets[0];
        let I = runMinutes(E);
        return E.w > 0 && I > 0 ? I / E.w : 1 / 0;
      };
      if (c > Math.max(...z.map((T) => T.sets[0].w))) {
        $ = `New personal best: longest run, ${fmtNum(c)} mi.`;
      } else if (p / c < Math.min(...z.map(x))) {
        $ = `New personal best: fastest pace, ${fmtPace(p / c)} per mile.`;
      }
    }
    let d = {
      id: newId(),
      date: today(),
      ex: "Run",
      sets: [makeRunSet(c, p)],
      mt: nowISO(),
    };
    let D = checkAchievements(
      {
        ...t,
        log: [...t.log, d],
      },
      today(),
    );
    // A run counts for the kaiju too: the team earns EXP (Cardio kaiju get
    // the type bonus) and a kaiju shows up, a Cardio one most likely.
    let kj = t.kaiju
      ? applyWorkout(
          { ...t, log: [...t.log, d] },
          {
            entries: [d],
            prs: [],
            finishedPlan: false,
            date: today(),
            day: "",
            unlockedAch: { ...(t.achSeen || {}), ...(D.state.achSeen || {}) },
          },
        )
      : null;
    update((x) => {
      let T = {
        ...x,
        log: [...x.log, d],
      };
      T.baselines = computeBaselines(T);
      T.achSeen = {
        ...(x.achSeen || {}),
        ...(D.state.achSeen || {}),
      };
      if (kj) T.kaiju = kj.state.kaiju;
      return T;
    });
    if (D.newly.length) {
      $ += " " + achievementToast(D.newly);
    }
    let met = kj && kj.result.meets.find((m) => !m.milestone);
    if (met) {
      let k2 = kj.state.kaiju;
      $ += ` ${displayName(speciesOf(k2, met.id), k2.owned[met.id])} showed up!`;
    }
    notify($);
    r("");
    h("");
  };
  return (
    <section className="card ex runx" aria-label="Run">
      <div className="ex-head">
        <h3 className="disp">
          <a className="exlink" href={hrefFor.exercise("Run")}>
            Run
          </a>
        </h3>
        <div className="ex-types">
          <TypeChip type="Cardio" small />
        </div>
      </div>
      <p className="lastline small">
        {k ? (
          <React.Fragment>
            <span className="strong">Last Time:</span>{" "}
            {`${fmtNum(k.sets[0].w)} mi in ${fmtPace(runMinutes(k.sets[0]))} on ${formatShortDate(k.date)}`}
          </React.Fragment>
        ) : (
          "No runs yet."
        )}
      </p>
      {U.length > 0 && (
        <p className="small muted run-week">
          {"This week: "}
          {U.join(", ")}
        </p>
      )}
      <div className="run-body">
        {(v.dist > 0 || v.step > 0) && <p className="small">{l.why}</p>}
        {(v.dist > 0 || (v.tTime > 0 && v.tDist > 0)) && (
          <div className="run-goals small">
            {v.dist > 0 && (
              <p>
                {"Distance goal: "}
                {fmtNum(v.dist)}
                {" mi. "}
                {w >= v.dist ? "Reached." : `Longest so far: ${fmtNum(w)} mi.`}
              </p>
            )}
            {v.tTime > 0 && v.tDist > 0 && (
              <p>
                {"Time goal: "}
                {fmtNum(v.tDist)}
                {" mi in "}
                {fmtPace(v.tTime)}
                {" ("}
                {fmtPace(v.tTime / v.tDist)}
                {" /mi). "}
                {L
                  ? `Best pace over ${fmtNum(v.tDist)} mi or more: ${fmtPace(L)} /mi.`
                  : `No run of ${fmtNum(v.tDist)} mi yet.`}
              </p>
            )}
          </div>
        )}
        <div className="run-fields">
          <label className="field">
            Distance (mi)
            <input
              className="inp w"
              inputMode="decimal"
              placeholder="miles"
              value={i}
              onChange={(z) => r(z.target.value)}
            />
          </label>
          <label className="field">
            Time
            <input
              className="inp w"
              inputMode="text"
              placeholder="mm:ss"
              value={f}
              onChange={(z) => h(z.target.value)}
            />
          </label>
          <div className="field">
            Pace<div className="inp w static">{C ? C + " /mi" : "-"}</div>
          </div>
        </div>
        <div className="run-acts">
          <button className="btn" onClick={F}>
            Log Run
          </button>
          {onRemove && (
            <button className="btn ghost" onClick={onRemove}>
              <XIcon size={14} aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
