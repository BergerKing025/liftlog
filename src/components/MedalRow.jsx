import React from "react";
import { MEDAL_TIERS } from "../constants.js";
import { fmtNum, fmtThousands } from "../lib/format.js";
import { Medal } from "../ui/icons.jsx";

// One medal (Sets, Volume or Max Weight) with its progress bar.
export function MedalRow({ medal: b, run, maxDumbbell }) {
  return (
    <div className="medal-row">
      <div className="medal-top">
        <span className="small strong">{b.label}</span>
        {b.tier ? (
          <span className={"medal m-" + b.tier}>
            <Medal size={13} aria-hidden="true" />
            {b.tier}
          </span>
        ) : (
          <span className="muted small">No medal yet</span>
        )}
      </div>
      <div
        className="prog"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(Math.min(1, b.progress) * 100)}
      >
        <div
          className={"prog-f " + (b.tier ? "m-" + b.tier : "")}
          style={{
            width: Math.min(100, b.progress * 100) + "%",
          }}
        />
      </div>
      <p className="muted small">
        {b.cat === "max"
          ? b.next == null
            ? `${b.timed ? "" : "Est. max "}${fmtNum(b.total)}${b.timed ? " sec" : " lb"}. Platinum reached.`
            : `${b.timed ? "" : "Est. max "}${fmtNum(b.total)}${b.timed ? " sec" : " lb"}. ${fmtNum(b.next)}${b.timed ? " sec" : " lb"} for ${MEDAL_TIERS[b.level]}.`
          : b.next == null
            ? `${fmtThousands(b.total)} total. Platinum reached.`
            : `${fmtThousands(b.total)} of ${fmtThousands(b.next)} for ${MEDAL_TIERS[b.level]}`}
      </p>
      {b.cat === "max" && b.capped && b.next != null && (
        <p className="muted small">
          {"That needs dumbbells heavier than your "}
          {maxDumbbell}
          {" lb."}
        </p>
      )}
      {b.cat === "max" && (
        <p className="muted small">
          {"Started at "}
          {fmtNum(b.start)}
          {b.timed ? " sec" : " lb"}
          {", "}
          {b.gain >= 0 ? "+" : ""}
          {Math.round(b.gain * 100)}
          {"% so far."}
        </p>
      )}
      {b.cat === "vol" && b.typical != null && (
        <p className="muted small">
          {"Typical session: about "}
          {run
            ? fmtNum(+b.typical.toFixed(1)) + " mi"
            : fmtThousands(Math.round(b.typical)) + (b.timed ? " sec" : " lb")}
          {"."}
          {b.provisional ? " Targets lock in after 3 sessions." : ""}
        </p>
      )}
    </div>
  );
}
