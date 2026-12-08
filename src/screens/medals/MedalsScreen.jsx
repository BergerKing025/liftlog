import React, { useMemo, useState } from "react";
import { MEDAL_TIERS } from "../../constants.js";
import {
  fmtDuration,
  fmtNum,
  fmtThousands,
  formatShortDate,
} from "../../lib/format.js";
import { computeMedals, getProfile } from "../../logic/medals.js";
import { Medal } from "../../ui/icons.jsx";
import { AchievementsList } from "./AchievementsList.jsx";

const MEDAL_SORTS = [
  ["closest", "Closest to Next Medal"],
  ["highest", "Highest Medal"],
  ["gain", "Biggest Strength Gain"],
  ["name", "Name (A to Z)"],
  ["sets", "Most Sets"],
  ["volume", "Most Volume"],
  ["recent", "Last Trained"],
];

export function MedalsScreen({ S: t, update }) {
  let [n, a] = useState("medals");
  let l = getProfile(t);
  let o = useMemo(
    () => computeMedals(t),
    [
      t.log,
      t.baselines,
      t.settings.profile,
      t.custom,
      t.overrides,
      t.settings.maxDumbbell,
    ],
  );
  let u = useMemo(() => {
    let w = {};
    t.log.forEach((b) => {
      if (!w[b.ex] || b.date > w[b.ex]) {
        w[b.ex] = b.date;
      }
    });
    return w;
  }, [t.log]);
  let [i, r] = useState("all");
  let [f, h] = useState(null);
  let c = t.settings.medalSort || "closest";
  let p = (w) => i === "all" || w.cat === i;
  let C = MEDAL_TIERS.map((w) => o.filter((b) => p(b) && b.tier === w).length);
  let k = {};
  o.forEach((w) => {
    (k[w.name] = k[w.name] || []).push(w);
  });
  let v = Object.entries(k)
    .map(([w, b]) => {
      let L = b.filter(($) => p($) && (!f || $.tier === f));
      let U = L.filter(($) => $.level < 4).sort(
        ($, d) => d.progress - $.progress,
      );
      let F = Math.max(0, ...L.map(($) => $.level));
      let z = b.find(($) => $.cat === "sets");
      let H = b.find(($) => $.cat === "vol");
      let W = b.find(($) => $.cat === "max");
      return {
        name: w,
        rs: L,
        cr: U[0] || null,
        closest: U.length ? U[0].progress : -1,
        maxLevel: F,
        score:
          F * 100 +
          L.reduce(($, d) => $ + d.level, 0) * 10 +
          (U.length ? Math.min(0.99, U[0].progress) : 0),
        sets: z.total,
        vol: H.total,
        gain: W ? W.gain : -9,
        run: w === "Run",
        timed: !!(H && H.timed),
        last: u[w] || "",
      };
    })
    .filter((w) => w.rs.length);
  let N = {
    closest: (w, b) => b.closest - w.closest,
    highest: (w, b) => b.score - w.score,
    gain: (w, b) => b.gain - w.gain,
    name: () => 0,
    sets: (w, b) => b.sets - w.sets,
    volume: (w, b) => b.vol - w.vol,
    recent: (w, b) => (w.last < b.last ? 1 : w.last > b.last ? -1 : 0),
  }[c];
  v.sort((w, b) => N(w, b) || w.name.localeCompare(b.name));
  let S = (w) =>
    c === "closest"
      ? w.cr
        ? `${Math.round(Math.min(1, w.cr.progress) * 100)}% to ${MEDAL_TIERS[w.cr.level]}`
        : "All maxed"
      : c === "highest"
        ? w.maxLevel
          ? MEDAL_TIERS[w.maxLevel - 1]
          : "No medal yet"
        : c === "gain"
          ? w.gain > -9
            ? `${w.gain >= 0 ? "+" : ""}${Math.round(w.gain * 100)}% since start`
            : ""
          : c === "sets"
            ? `${fmtThousands(w.sets)} ${w.run ? "runs" : "sets"}`
            : c === "volume"
              ? w.run
                ? `${fmtNum(+w.vol.toFixed(1))} mi`
                : w.timed
                  ? fmtDuration(w.vol)
                  : `${fmtThousands(Math.round(w.vol))} lb`
              : c === "recent" && w.last
                ? formatShortDate(w.last)
                : "";
  return (
    <div className="stack">
      <h1 className="sr-only">Medals</h1>
      <div className="seg viewseg" role="group" aria-label="Show">
        {[
          ["medals", "Medals"],
          ["achievements", "Achievements"],
        ].map(([w, b]) => (
          <button
            key={w}
            className={"segb" + (n === w ? " on" : "")}
            aria-pressed={n === w}
            onClick={() => a(w)}
          >
            {b}
          </button>
        ))}
      </div>
      {n === "achievements" ? (
        <AchievementsList S={t} />
      ) : (
        <React.Fragment>
          <div className="tally" role="group" aria-label="Filter by medal">
            {MEDAL_TIERS.map((w, b) => (
              <button
                key={w}
                className={
                  "tally-c m-" +
                  w +
                  (f === w ? " on" : "") +
                  (f && f !== w ? " dim" : "")
                }
                aria-pressed={f === w}
                onClick={() => h(f === w ? null : w)}
              >
                <span className="disp tally-n">{C[b]}</span>
                <span className="small">{w}</span>
              </button>
            ))}
          </div>
          {f && (
            <p className="muted small tier-note">
              {"Showing "}
              {f}
              {" medals only. Tap "}
              {f}
              {" again to show everything."}
            </p>
          )}
          <div className="seg">
            {[
              ["all", "All"],
              ["sets", "Sets"],
              ["vol", "Volume"],
              ["max", "Max Weight"],
            ].map(([w, b]) => (
              <button
                key={w}
                className={"segb" + (i === w ? " on" : "")}
                aria-pressed={i === w}
                onClick={() => r(w)}
              >
                {b}
              </button>
            ))}
          </div>
          <p className="muted small medal-note">
            {"Targets use strength standards for a "}
            {l.sex}
            {", age "}
            {l.age}
            {", "}
            {fmtNum(l.weight)}
            {" lb lifter. Change that in Settings, Account, Profile."}
          </p>
          <label className="field sortfield">
            Sort by
            <select
              className="inp"
              value={c}
              onChange={(w) =>
                update((b) => ({
                  ...b,
                  settings: {
                    ...b.settings,
                    medalSort: w.target.value,
                  },
                }))
              }
            >
              {MEDAL_SORTS.map(([w, b]) => (
                <option key={w} value={w}>
                  {b}
                </option>
              ))}
            </select>
          </label>
          {v.length === 0 && (
            <p className="muted small emptymsg">
              {f
                ? `No ${f} medals${i === "all" ? "" : " in this category"} yet.`
                : "No medals to show."}
            </p>
          )}
          {v.map((w) => (
            <section className="card" key={w.name}>
              <div className="medal-head">
                <h3 className="disp">{w.name}</h3>
                {S(w) && <span className="sorttag small">{S(w)}</span>}
              </div>
              {w.rs.map((b) => (
                <div className="medal-row" key={b.key}>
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
                      {t.settings.maxDumbbell}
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
                      {w.run
                        ? fmtNum(+b.typical.toFixed(1)) + " mi"
                        : fmtThousands(Math.round(b.typical)) +
                          (b.timed ? " sec" : " lb")}
                      {"."}
                      {b.provisional
                        ? " Targets lock in after 3 sessions."
                        : ""}
                    </p>
                  )}
                </div>
              ))}
            </section>
          ))}
        </React.Fragment>
      )}
    </div>
  );
}
