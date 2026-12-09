import React from "react";
import { NoteText } from "./ExerciseNote.jsx";
import { fmtTimedSets } from "../../logic/exercises.js";
import { timedWeightJump } from "../../logic/progression.js";
import { hrefFor } from "../../lib/router.js";
import { useEffect, useRef, useState } from "react";
import { KindChip } from "../../components/KindChip.jsx";
import { WeightBadge } from "../../components/WeightBadge.jsx";
import {
  fmtDuration,
  fmtHoldTimes,
  fmtNum,
  formatShortDate,
} from "../../lib/format.js";
import { fmtSets } from "../../logic/exercises.js";
import {
  Check,
  Lock,
  Minus,
  Play,
  Plus,
  Square,
  X as XIcon,
} from "../../ui/icons.jsx";

export function ExerciseCard({
  item,
  cfg,
  look,
  tapeColor,
  note,
  noteEl,
  onSets,
  onRemove,
  onFreeze,
  notify,
  startRest,
}) {
  let { sug } = item;
  let p = cfg.mode === "time";
  // Timed exercise that also tracks weight, like a farmer carry: one weight
  // for the whole exercise, applied to every set not yet checked off.
  let tw = p && !!cfg.weighted;
  let wStep = timedWeightJump(cfg);
  let curW =
    parseFloat(
      (item.sets.find(($) => !$.done) || item.sets[0] || { w: "" }).w,
    ) || 0;
  let setAllWeights = (val) =>
    onSets(item.sets.map(($) => ($.done ? $ : { ...$, w: String(val) })));
  let C = ($, d, D) =>
    onSets(
      item.sets.map((x, T) =>
        T === $
          ? {
              ...x,
              [d]: D,
            }
          : x,
      ),
    );
  let k = ($, d) => {
    let D = parseFloat(item.sets[$].w) || 0;
    C($, "w", String(Math.max(0, +(D + d).toFixed(2))));
  };
  let v = ($, d) => {
    let D = parseFloat(item.sets[$].r) || 0;
    C($, "r", String(Math.max(0, Math.round(D + d))));
  };
  let [N, S] = useState(null);
  let [, w] = useState(0);
  let b = useRef(false);
  let L = N ? Math.max(0, Math.floor((Date.now() - N.t0) / 1000)) : 0;
  useEffect(() => {
    if (!N) {
      return;
    }
    let $ = setInterval(() => {
      w((D) => D + 1);
      let d = Math.floor((Date.now() - N.t0) / 1000);
      if (!b.current && sug.target && d >= sug.target) {
        b.current = true;
        try {
          if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
          }
        } catch {}
      }
    }, 250);
    return () => clearInterval($);
  }, [N]);
  let U = ($) => {
    if (N && N.i === $) {
      C($, "r", String(L));
      S(null);
      return;
    }
    if (!N) {
      b.current = false;
      S({
        i: $,
        t0: Date.now(),
      });
    }
  };
  let F = ($) => {
    if (N && N.i === $) {
      return;
    }
    let d = item.sets[$];
    if (!d.done) {
      if (!(parseFloat(d.r) > 0) || isNaN(parseFloat(d.w))) {
        notify(p ? "Enter the seconds first." : "Enter reps and weight first.");
        return;
      }
      startRest();
    }
    onSets(
      item.sets.map((D, x) =>
        x === $
          ? {
              ...D,
              done: !D.done,
            }
          : D,
      ),
    );
  };
  let z = () => {
    let $ = item.sets[item.sets.length - 1] || {
      w: "",
    };
    onSets([
      ...item.sets,
      {
        r: "",
        w: $.w,
        done: false,
      },
    ]);
  };
  let H = item.sets.filter(($) => $.done).length;
  let allDone = H > 0 && H === item.sets.length;
  // Gold outline: every set done, at least the goal number of sets, each
  // set at or above the rep goal (or target time), all at one weight.
  let goalHit =
    allDone &&
    item.sets.length >= cfg.sets &&
    item.sets.every(($) => Number($.r) >= (p ? sug.target : cfg.goal)) &&
    new Set(item.sets.map(($) => Number($.w) || 0)).size === 1;
  let W = sug.last && sug.last.sets ? sug.last.sets : [];
  return (
    <section
      className={
        "card ex" + (allDone ? " complete" : "") + (goalHit ? " goal-hit" : "")
      }
      aria-label={item.name}
    >
      <div className="ex-head">
        <div className="ex-title">
          <h3 className="disp">
            <a className="exlink" href={hrefFor.exercise(item.name)}>
              {item.name}
            </a>
          </h3>
          <p className="muted small">
            {cfg.muscles.join(", ") || "Custom"}
            {" / "}
            {cfg.type}
            {p
              ? `. Timed: ${cfg.sets} sets, ${fmtDuration(sug.target)} each${tw && sug.weight ? ` at ${fmtNum(sug.weight)} lb` : ""}`
              : cfg.sets !== 3 || cfg.goal !== 12
                ? `. Goal: ${cfg.sets} sets of ${cfg.goal}`
                : ""}
          </p>
        </div>
        <WeightBadge
          weight={p ? sug.target : sug.weight}
          look={look}
          color={tapeColor}
          timed={p}
        />
      </div>
      <div className="why">
        <KindChip kind={sug.kind} timed={p} />
        {sug.why && <p className="small">{sug.why}</p>}
      </div>
      {sug.last ? (
        <p className="lastline small">
          <span className="strong">
            {"Last time, "}
            {formatShortDate(sug.last.date)}
            {":"}
          </span>{" "}
          {p ? fmtTimedSets(sug.last.sets) : fmtSets(sug.last.sets)}
        </p>
      ) : (
        <p className="lastline small muted">
          No history yet. This session sets the bar.
        </p>
      )}
      <NoteText text={note} />
      {tw && (
        <div className="tw-row">
          <span className="small strong">Weight</span>
          <button
            className="step"
            aria-label={`${item.name}: lighter`}
            onClick={() => setAllWeights(Math.max(0, curW - wStep))}
          >
            <Minus size={14} />
          </button>
          <input
            className="inp w"
            inputMode="decimal"
            aria-label={`${item.name} weight in pounds`}
            value={item.sets.find(($) => !$.done)?.w ?? item.sets[0]?.w ?? ""}
            onChange={(e) => setAllWeights(e.target.value)}
          />
          <button
            className="step"
            aria-label={`${item.name}: heavier`}
            onClick={() => setAllWeights(curW + wStep)}
          >
            <Plus size={14} />
          </button>
          <span className="muted small">lb</span>
        </div>
      )}
      <div className="sets">
        {item.sets.map(($, d) => {
          let D = W[d];
          let x = null;
          if ($.done && D) {
            let E = parseFloat($.r);
            let I = parseFloat($.w);
            if (p) {
              if (tw && I > (Number(D.w) || 0)) {
                x = `+${fmtNum(+(I - (Number(D.w) || 0)).toFixed(2))} lb`;
              } else if (E > D.r) {
                x = `+${fmtNum(E - D.r)} sec`;
              } else if (E === D.r) {
                x = "Matched";
              }
            } else if (I > D.w) {
              x = `+${fmtNum(+(I - D.w).toFixed(2))} lb`;
            } else if (I === D.w && E > D.r) {
              x = `+${E - D.r} rep${E - D.r > 1 ? "s" : ""}`;
            } else if (I === D.w && E === D.r) {
              x = "Matched";
            }
          }
          let T = !!N && N.i === d;
          return (
            <div className="setwrap" key={d}>
              {p ? (
                <div className={"setrow timed" + ($.done ? " done" : "")}>
                  <span className="setn muted">{d + 1}</span>
                  <button
                    className="step"
                    aria-label="Shorter"
                    onClick={() => v(d, -5)}
                    disabled={$.done || T}
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    className={
                      "inp w" +
                      (T && sug.target && L >= sug.target ? " hit" : "")
                    }
                    inputMode="numeric"
                    aria-label={`Set ${d + 1} seconds`}
                    value={T ? String(L) : $.r}
                    onChange={(E) => C(d, "r", E.target.value)}
                    disabled={$.done || T}
                  />
                  <button
                    className="step"
                    aria-label="Longer"
                    onClick={() => v(d, 5)}
                    disabled={$.done || T}
                  >
                    <Plus size={14} />
                  </button>
                  <span className="muted">sec</span>
                  <button
                    className={"timerbtn" + (T ? " on" : "")}
                    aria-label={
                      T
                        ? `Stop timer for set ${d + 1}`
                        : `Start timer for set ${d + 1}`
                    }
                    onClick={() => U(d)}
                    disabled={$.done || (!!N && !T)}
                  >
                    {T ? <Square size={15} /> : <Play size={15} />}
                  </button>
                  <button
                    className={"check" + ($.done ? " on" : "")}
                    aria-label={
                      $.done ? `Undo set ${d + 1}` : `Finish set ${d + 1}`
                    }
                    aria-pressed={$.done}
                    onClick={() => F(d)}
                    disabled={T}
                  >
                    <Check size={18} />
                  </button>
                </div>
              ) : (
                <div className={"setrow" + ($.done ? " done" : "")}>
                  <span className="setn muted">{d + 1}</span>
                  <input
                    className="inp"
                    inputMode="numeric"
                    aria-label={`Set ${d + 1} reps`}
                    value={$.r}
                    onChange={(E) => C(d, "r", E.target.value)}
                    disabled={$.done}
                  />
                  <span className="muted">reps at</span>
                  <button
                    className="step"
                    aria-label="Lighter"
                    onClick={() => k(d, -cfg.inc)}
                    disabled={$.done}
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    className="inp w"
                    inputMode="decimal"
                    aria-label={`Set ${d + 1} weight`}
                    value={$.w}
                    onChange={(E) => C(d, "w", E.target.value)}
                    disabled={$.done}
                  />
                  <button
                    className="step"
                    aria-label="Heavier"
                    onClick={() => k(d, cfg.inc)}
                    disabled={$.done}
                  >
                    <Plus size={14} />
                  </button>
                  <button
                    className={"check" + ($.done ? " on" : "")}
                    aria-label={
                      $.done ? `Undo set ${d + 1}` : `Finish set ${d + 1}`
                    }
                    aria-pressed={$.done}
                    onClick={() => F(d)}
                  >
                    <Check size={18} />
                  </button>
                </div>
              )}
              {x && (
                <div className="prevline small">
                  <span className="beat">{x}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <details className="more">
        <summary>More</summary>
        <div className="more-body small">
          <button className="btn ghost sm" onClick={z}>
            <Plus size={14} aria-hidden="true" />
            Add Set
          </button>
          {noteEl}
          <button
            className={"btn ghost sm" + (cfg.frozen ? " on" : "")}
            aria-pressed={!!cfg.frozen}
            onClick={onFreeze}
          >
            <Lock size={14} aria-hidden="true" />
            {cfg.frozen ? "Unfreeze" : p ? "Freeze Target" : "Freeze Weight"}
          </button>
          <button className="btn ghost sm danger skip" onClick={onRemove}>
            <XIcon size={14} aria-hidden="true" />
            Skip
          </button>
        </div>
      </details>
    </section>
  );
}
