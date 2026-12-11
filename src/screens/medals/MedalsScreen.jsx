import React, { useMemo, useState } from "react";
import { MedalBadges } from "../../components/MedalBadges.jsx";
import { hrefFor } from "../../lib/router.js";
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
  let desk = t.settings.layout === "desktop";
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
          <div className="medal-tools">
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
            {!(l.ageSet && l.weightSet) ? (
              <p className="muted small medal-note">
                Add your age and weight in Settings, Account, Profile for
                targets that fit you.
              </p>
            ) : (
              <p className="muted small medal-note">
                {"Targets use strength standards for a "}
                {l.sex}
                {", age "}
                {l.age}
                {", "}
                {fmtNum(l.weight)}
                {" lb lifter. Change that in Settings, Account, Profile."}
              </p>
            )}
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
          </div>
          {v.length === 0 && (
            <p className="muted small emptymsg">
              {f
                ? `No ${f} medals${i === "all" ? "" : " in this category"} yet.`
                : "No medals to show."}
            </p>
          )}
          {desk && v.length > 0 && (
            <section
              className={"card medal-table" + (i === "all" ? " all" : "")}
            >
              {i === "all" && (
                <div className="mt-row mt-head small muted">
                  <span>Exercise</span>
                  <span className="mt-cols">
                    <span>Sets</span>
                    <span>Volume</span>
                    <span>Max</span>
                  </span>
                </div>
              )}
              {v.map((w) => (
                <div
                  className={"mt-row" + (i === "all" ? "" : " one")}
                  key={w.name}
                >
                  <div className="mt-name">
                    <a
                      className="exlink strong"
                      href={hrefFor.exercise(w.name)}
                    >
                      {w.name}
                    </a>
                    {S(w) && <span className="small muted">{S(w)}</span>}
                  </div>
                  <MedalBadges
                    medals={w.rs}
                    run={w.run}
                    detail
                    inline
                    slots={i === "all" ? ["sets", "vol", "max"] : [i]}
                  />
                </div>
              ))}
            </section>
          )}
          {!desk &&
            v.map((w) => (
              <section className="card" key={w.name}>
                <div className="medal-head">
                  <h3 className="disp">
                    <a className="exlink" href={hrefFor.exercise(w.name)}>
                      {w.name}
                    </a>
                  </h3>
                  {S(w) && <span className="sorttag small">{S(w)}</span>}
                </div>
                <MedalBadges medals={w.rs} run={w.run} detail />
              </section>
            ))}
        </React.Fragment>
      )}
    </div>
  );
}
