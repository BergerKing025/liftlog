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
import { MedalRows } from "../../components/MedalBadges.jsx";
import { ACHIEVEMENTS } from "../../data/achievements.js";
import { computeAchievements } from "../../logic/achievements.js";
import { today } from "../../lib/format.js";
import { Trophy } from "../../ui/icons.jsx";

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
      let L = b.filter(
        ($) => p($) && (!f || (f === "none" ? !$.tier : $.tier === f)),
      );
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
  if (desk) {
    let none = o.filter((w) => p(w) && !w.tier).length;
    let earned = o.filter((w) => w.tier).length;
    return (
      <DeskMedals
        {...{ t, update, view: n, setView: a, cat: i, setCat: r, tier: f }}
        {...{
          setTier: h,
          sort: c,
          tiers: C,
          none,
          list: v,
          label: S,
          prof: l,
          earned,
        }}
      />
    );
  }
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
          {v.map((w) => (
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

const TOTAL_PTS = ACHIEVEMENTS.reduce((s, a) => s + a.pts, 0);

function DeskMedals(props) {
  let { t, update, view, setView, cat, setCat, tier, setTier } = props;
  let { sort, tiers, none, list, label, prof, earned } = props;
  let ach = useMemo(
    () => computeAchievements(t, today()),
    [
      t.log,
      t.weights,
      t.workouts,
      t.settings,
      t.custom,
      t.overrides,
      t.baselines,
    ],
  );
  let got = ach.filter((x) => x.unlocked);
  let [achF, setAchF] = useState("all");
  let pts = got.reduce(
    (s, x) => s + ((ACHIEVEMENTS.find((a) => a.id === x.id) || {}).pts || 0),
    0,
  );
  return (
    <div className="md-wrap">
      <h1 className="sr-only">Medals</h1>
      <aside className="md-side">
        <button
          className={"md-view" + (view === "medals" ? " on" : "")}
          aria-pressed={view === "medals"}
          onClick={() => setView("medals")}
        >
          <span className="md-view-ic">
            <Medal size={22} aria-hidden="true" />
          </span>
          <span className="md-view-t">
            <b className="disp">Medals</b>
            <span className="small muted">{`${earned} earned`}</span>
          </span>
        </button>
        <button
          className={"md-view ach" + (view === "achievements" ? " on" : "")}
          aria-pressed={view === "achievements"}
          onClick={() => setView("achievements")}
        >
          <span className="md-view-ic gold">
            <Trophy size={22} aria-hidden="true" />
          </span>
          <span className="md-view-t">
            <b className="disp">Achievements</b>
            <span className="small muted">{`${got.length} of ${ach.length} unlocked`}</span>
          </span>
          <span className="md-pts">
            <b className="disp">{pts}</b>
            <span className="small muted">{`/${TOTAL_PTS} pts`}</span>
          </span>
          <span className="md-pbar">
            <i style={{ width: (pts / TOTAL_PTS) * 100 + "%" }} />
          </span>
        </button>
        {view === "achievements" && (
          <div>
            <h4 className="md-h">Show</h4>
            {[
              ["all", "All", ach.length],
              ["unlocked", "Unlocked", got.length],
              ["locked", "Locked", ach.length - got.length],
            ].map(([w, b, k]) => (
              <button
                key={w}
                className={"md-opt" + (achF === w ? " sel" : "")}
                aria-pressed={achF === w}
                onClick={() => setAchF(w)}
              >
                {b}
                <b>{k}</b>
              </button>
            ))}
          </div>
        )}
        {view === "medals" && (
          <React.Fragment>
            <div>
              <h4 className="md-h">Medals</h4>
              {MEDAL_TIERS.map((w, b) => (
                <button
                  key={w}
                  className={"md-opt" + (tier === w ? " on" : "")}
                  aria-pressed={tier === w}
                  onClick={() => setTier(tier === w ? null : w)}
                >
                  <i className={"md-dot m-" + w} />
                  {w}
                  <b>{tiers[b]}</b>
                </button>
              ))}
              <button
                className={"md-opt muted" + (tier === "none" ? " on" : "")}
                aria-pressed={tier === "none"}
                onClick={() => setTier(tier === "none" ? null : "none")}
              >
                <i className="md-dot none" />
                No medal
                <b>{none}</b>
              </button>
            </div>
            <div>
              <h4 className="md-h">Show</h4>
              {[
                ["all", "All categories"],
                ["sets", "Sets"],
                ["vol", "Volume"],
                ["max", "Max Weight"],
              ].map(([w, b]) => (
                <button
                  key={w}
                  className={"md-opt" + (cat === w ? " sel" : "")}
                  aria-pressed={cat === w}
                  onClick={() => setCat(w)}
                >
                  {b}
                </button>
              ))}
            </div>
            <label className="field md-sort">
              <span className="md-h">Sort</span>
              <select
                className="inp"
                value={sort}
                onChange={(w) =>
                  update((b) => ({
                    ...b,
                    settings: { ...b.settings, medalSort: w.target.value },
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
            <p className="small muted md-note">
              {prof.ageSet && prof.weightSet
                ? `Targets use strength standards for a ${prof.sex}, age ${prof.age}, ${fmtNum(prof.weight)} lb lifter.`
                : "Add your age and weight in Settings, Account, Profile for targets that fit you."}
            </p>
          </React.Fragment>
        )}
      </aside>
      <div className="md-main">
        {view === "achievements" ? (
          <AchievementsList S={t} desk filter={achF} />
        ) : list.length === 0 ? (
          <p className="muted small emptymsg">
            {tier
              ? `No ${tier === "none" ? "unmedaled" : tier} medals${cat === "all" ? "" : " in this category"}.`
              : "No medals to show."}
          </p>
        ) : (
          <div className="md-list">
            {list.map((w) => (
              <section className="card md-card" key={w.name}>
                <div className="md-card-h">
                  <a className="exlink" href={hrefFor.exercise(w.name)}>
                    {w.name}
                  </a>
                  {label(w) && <span className="small muted">{label(w)}</span>}
                </div>
                <MedalRows medals={w.rs} run={w.run} />
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
