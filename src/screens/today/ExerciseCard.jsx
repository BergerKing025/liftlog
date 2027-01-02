import { TypeChip } from "../kaiju/KaijuArt.jsx";
import React from "react";
import { chime, unlockAudio } from "../../lib/sound.js";
import { NoteText } from "./ExerciseNote.jsx";
import { fmtTimedSets } from "../../logic/exercises.js";
import { timedWeightJump } from "../../logic/progression.js";
import { hrefFor } from "../../lib/router.js";
import { useEffect, useRef, useState } from "react";
import { kindLabel } from "../../components/KindChip.jsx";
import { WeightStatus } from "../../components/WeightStatus.jsx";
import { WeightBadge } from "../../components/WeightBadge.jsx";
import {
  fmtDuration,
  fmtHoldTimes,
  fmtNum,
  fmtSeconds,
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
  // Timed exercise that also tracks weight, like a farmer carry: its set
  // rows look like weighted ones, with seconds in place of reps.
  let tw = p && !!cfg.weighted;
  // Reps only (bodyweight): no weight box, just reps.
  let ro = cfg.mode === "reps";
  let wStep = timedWeightJump(cfg);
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
  let [skipAsk, setSkipAsk] = useState(false);
  useEffect(() => {
    if (!skipAsk) return;
    let id = setTimeout(() => setSkipAsk(false), 4000);
    return () => clearTimeout(id);
  }, [skipAsk]);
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
        chime();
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
      unlockAudio();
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
      if (!(parseFloat(d.r) > 0) || (!ro && isNaN(parseFloat(d.w)))) {
        notify(
          p
            ? "Enter the seconds first."
            : ro
              ? "Enter the reps first."
              : "Enter reps and weight first.",
        );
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
    item.sets.every(($) => Number($.r) >= (p || ro ? sug.target : cfg.goal)) &&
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
        <div className="ex-weight">
          {(() => {
            let n = (p && !tw) || ro ? sug.target : sug.weight;
            let timed = p && !tw;
            let label = kindLabel(sug.kind, p, ro);
            let status = (
              <WeightStatus
                kind={sug.kind}
                label={label}
                onClick={() =>
                  notify(sug.why ? `${label}. ${sug.why}` : `${label}.`)
                }
              />
            );
            return (look || "plain") === "plain" ? (
              <div className="exw">
                <b className="exw-n">
                  {n == null ? "?" : timed ? fmtSeconds(n) : fmtNum(n)}
                </b>
                <span className="exw-side">
                  {status}
                  <span className="exw-u">
                    {timed ? (n >= 60 ? "min" : "sec") : ro ? "reps" : "lb"}
                  </span>
                </span>
              </div>
            ) : (
              <div className="exw-other">
                <WeightBadge
                  weight={n}
                  look={look}
                  color={tapeColor}
                  timed={timed}
                  reps={ro}
                />
                {status}
              </div>
            );
          })()}
        </div>
        <h3 className="disp">
          <a className="exlink" href={hrefFor.exercise(item.name)}>
            {item.name}
          </a>
        </h3>
        <div className="ex-types">
          {(cfg.muscles.length ? cfg.muscles : ["Custom"]).map((m) => (
            <TypeChip key={m} type={m} small />
          ))}
        </div>
      </div>
      {sug.last ? (
        <p className="lastline small">
          <span className="strong">{"Last Time:"}</span>{" "}
          {p
            ? fmtTimedSets(sug.last.sets)
            : ro
              ? sug.last.sets.map((x) => x.r).join(", ") + " reps"
              : fmtSets(sug.last.sets)}
        </p>
      ) : (
        <p className="lastline small muted">
          No history yet. This session sets the bar.
        </p>
      )}
      <NoteText text={note} />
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
              {ro ? (
                <div className={"setrow timed reps" + ($.done ? " done" : "")}>
                  <span className="setn muted">{d + 1}</span>
                  <button
                    className="step"
                    aria-label="Fewer reps"
                    onClick={() => v(d, -1)}
                    disabled={$.done}
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    className="inp w"
                    inputMode="numeric"
                    aria-label={`Set ${d + 1} reps`}
                    placeholder={sug.target ? String(sug.target) : undefined}
                    value={$.r}
                    onChange={(E) => C(d, "r", E.target.value)}
                    disabled={$.done}
                  />
                  <button
                    className="step"
                    aria-label="More reps"
                    onClick={() => v(d, 1)}
                    disabled={$.done}
                  >
                    <Plus size={14} />
                  </button>
                  <span className="muted">reps</span>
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
              ) : p && !tw ? (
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
                    aria-label={`Set ${d + 1} ${tw ? "seconds" : "reps"}`}
                    placeholder={String(
                      (tw ? sug.target : sug.reps && sug.reps[d]) || "",
                    )}
                    value={$.r}
                    onChange={(E) => C(d, "r", E.target.value)}
                    disabled={$.done}
                  />
                  <span className="muted">{tw ? "s ×" : "×"}</span>
                  <button
                    className="step"
                    aria-label="Lighter"
                    onClick={() => k(d, -(tw ? wStep : cfg.inc))}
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
                    onClick={() => k(d, tw ? wStep : cfg.inc)}
                    disabled={$.done}
                  >
                    <Plus size={14} />
                  </button>
                  <span className="muted unit">lb</span>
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
            {cfg.frozen
              ? "Unfreeze"
              : p || ro
                ? "Freeze Target"
                : "Freeze Weight"}
          </button>
          <button
            className={"btn ghost sm danger skip" + (skipAsk ? " confirm" : "")}
            onClick={() => {
              if (skipAsk) {
                setSkipAsk(false);
                onRemove();
              } else {
                setSkipAsk(true);
              }
            }}
          >
            <XIcon size={14} aria-hidden="true" />
            {skipAsk ? "Confirm Skip" : "Skip"}
          </button>
        </div>
      </details>
    </section>
  );
}
