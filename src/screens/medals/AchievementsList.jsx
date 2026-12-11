import React, { useMemo, useState } from "react";
import { ACHIEVEMENTS } from "../../data/achievements.js";
import { today } from "../../lib/format.js";
import { computeAchievements } from "../../logic/achievements.js";
import { AchievementCard } from "./AchievementCard.jsx";

export function AchievementsList({ S, desk, filter }) {
  let s = today();
  let [own, a] = useState("all");
  let n = filter || own;
  let l = useMemo(
    () => computeAchievements(S, s),
    [
      S.log,
      S.weights,
      S.workouts,
      S.settings,
      S.custom,
      S.overrides,
      S.baselines,
    ],
  );
  let o = S.achSeen || {};
  let u = l.map((C) => ({
    ...ACHIEVEMENTS.find((v) => v.id === C.id),
    ...C,
    date: C.date || (C.unlocked ? o[C.id] : null) || null,
  }));
  let i = u.filter((C) => C.unlocked);
  let r = i.reduce((C, k) => C + k.pts, 0);
  let f = ACHIEVEMENTS.reduce((C, k) => C + k.pts, 0);
  let h = [...i].sort((C, k) =>
    C.date < k.date ? 1 : C.date > k.date ? -1 : 0,
  );
  let c = u
    .filter((C) => !C.unlocked)
    .sort(
      (C, k) =>
        (C.secret ? 1 : 0) - (k.secret ? 1 : 0) ||
        k.cur / k.target - C.cur / C.target,
    );
  let p = n === "unlocked" ? h : n === "locked" ? c : [...h, ...c];
  return (
    <React.Fragment>
      {!desk && (
        <section className="card ach-total">
          <div className="ach-score">
            <span className="disp ach-n">{r}</span>
            <span className="muted small">
              {" of "}
              {f}
              {" points"}
            </span>
          </div>
          <p className="small">
            {i.length}
            {" of "}
            {u.length}
            {" achievements unlocked"}
          </p>
          <div
            className="prog"
            role="progressbar"
            aria-label="Achievement points"
            aria-valuemin={0}
            aria-valuemax={f}
            aria-valuenow={r}
          >
            <div
              className="prog-f m-Gold"
              style={{
                width: (r / f) * 100 + "%",
              }}
            />
          </div>
        </section>
      )}
      {!desk && (
        <div className="seg" role="group" aria-label="Filter achievements">
          {[
            ["all", "All"],
            ["unlocked", "Unlocked"],
            ["locked", "Locked"],
          ].map(([C, k]) => (
            <button
              key={C}
              className={"segb" + (n === C ? " on" : "")}
              aria-pressed={n === C}
              onClick={() => a(C)}
            >
              {k}
            </button>
          ))}
        </div>
      )}
      <div className="ach-grid">
        {p.map((C) => (
          <AchievementCard key={C.id} a={C} />
        ))}
      </div>
    </React.Fragment>
  );
}
