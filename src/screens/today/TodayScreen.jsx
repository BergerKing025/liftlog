import React, { useEffect, useState } from "react";
import { CoinIcon } from "../../components/CoinIcon.jsx";
import { Pencil } from "../../ui/icons.jsx";
import { chime, unlockAudio } from "../../lib/sound.js";
import {
  fmtThousands,
  formatShortDate,
  pad2,
  today,
} from "../../lib/format.js";
import {
  buildDraft,
  buildDraftItem,
  draftHasProgress,
  finishWorkout,
  routineChoices,
  toggleFreeze,
} from "../../logic/draft.js";
import { allExerciseNames, getExerciseConfig } from "../../logic/exercises.js";
import { describeNext } from "../../logic/progression.js";
import { describePR } from "../../logic/records.js";
import { activeVacation, weeksSinceDeload } from "../../logic/schedule.js";
import { Medal, Timer, Trophy } from "../../ui/icons.jsx";
import { Confetti } from "./Confetti.jsx";
import { ExerciseCard } from "./ExerciseCard.jsx";
import { ExerciseNote } from "./ExerciseNote.jsx";
import { RunCard } from "./RunCard.jsx";
import { KaijuRecap } from "../kaiju/KaijuRecap.jsx";

export function TodayScreen({ S: t, update, notify, userName }) {
  let l = t.draft;
  let [o, u] = useState(0);
  let [i, r] = useState(null);
  let [f, h] = useState(null);
  let [c, p] = useState("");
  let [C, k] = useState(null);
  let [kr, setKr] = useState(null); // kaiju recap after Finish Workout
  useEffect(() => {
    if (o <= 0) {
      return;
    }
    let d = setTimeout(() => {
      if (o === 1) {
        chime();
      }
      u((D) => D - 1);
    }, 1000);
    return () => clearTimeout(d);
  }, [o]);
  let v = draftHasProgress(l);
  let N = weeksSinceDeload(t, l.day, today());
  let S = activeVacation(t, today());
  let w = l.items.filter(
    (d) => d.sug.kind === "stall" || d.sug.kind === "maxdb",
  ).length;
  let b = (d) =>
    update((D) => ({
      ...D,
      draft: d(D.draft),
    }));
  let L = (d) => {
    if (d !== l.day) {
      if (v) {
        h({
          type: "day",
          day: d,
        });
        return;
      }
      update((D) => ({
        ...D,
        draft: buildDraft(D, d, D.draft.deload, today()),
      }));
    }
  };
  let U = () => {
    if (v) {
      h({
        type: "deload",
      });
      return;
    }
    update((d) => ({
      ...d,
      draft: buildDraft(d, d.draft.day, !d.draft.deload, today()),
    }));
  };
  let F = () => {
    if (f.type === "day") {
      update((d) => ({
        ...d,
        draft: buildDraft(d, f.day, d.draft.deload, today()),
      }));
    } else {
      update((d) => ({
        ...d,
        draft: buildDraft(d, d.draft.day, !d.draft.deload, today()),
      }));
    }
    h(null);
  };
  let z = () => {
    let d = finishWorkout(t);
    if (!d) {
      notify("Mark at least one set done first.");
      return;
    }
    update(() => d.state);
    r(d.summary);
    if (d.summary.kaiju) setKr(d.summary.kaiju);
    u(0);
    if (t.settings.confetti !== false) {
      k((D) => ({
        id: (D ? D.id : 0) + 1,
        count:
          d.summary.prs.length ||
          d.summary.unlocks.length ||
          d.summary.ach.length
            ? 90
            : 40,
      }));
    }
  };
  let W = (d) => {
    if (d) {
      update((D) => ({
        ...D,
        draft: {
          ...D.draft,
          items: [
            ...D.draft.items,
            buildDraftItem(D, d, D.draft.deload, today(), D.draft.day),
          ],
        },
      }));
      p("");
    }
  };
  let $ = allExerciseNames(t).filter((d) => !l.items.some((D) => D.name === d));
  return (
    <div className="stack">
      {C && <Confetti key={C.id} count={C.count} />}
      {kr && (
        <KaijuRecap
          S={t}
          result={kr}
          update={update}
          onDone={() => setKr(null)}
        />
      )}
      <div className="titlebar">
        <button
          className={"switch" + (l.deload ? " on" : "")}
          role="switch"
          aria-checked={l.deload}
          onClick={U}
        >
          <span className="knob" /> <span className="small">Deload Week</span>
        </button>
      </div>
      <div className="pills" role="tablist" aria-label="Choose workout">
        {routineChoices(t, l.day).map((d) => (
          <button
            key={d}
            role="tab"
            aria-selected={d === l.day}
            className={"pill" + (d === l.day ? " on" : "")}
            onClick={() => L(d)}
          >
            {d}
          </button>
        ))}
      </div>
      {f && (
        <div className="notice warn" role="alert">
          <p className="small">
            {
              "You've already marked sets done. Switching rebuilds this workout and clears them."
            }
          </p>
          <div className="row">
            <button className="btn sm" onClick={F}>
              Switch anyway
            </button>
            <button className="btn sm ghost" onClick={() => h(null)}>
              Keep going
            </button>
          </div>
        </div>
      )}
      {S && (
        <div className="notice">
          <p className="small">
            {"Vacation mode is on until "}
            {formatShortDate(S.end)}
            {
              ". Streaks and deload timers are paused, and you can still log a workout if you feel like it."
            }
          </p>
        </div>
      )}
      {!l.deload && !S && (N >= 8 || w >= 3) && (
        <div className="notice">
          <p className="small">
            {N >= 8
              ? `It's been ${N} weeks since your last easier week on ${l.day}.`
              : `${w} exercises are stalled or capped.`}
            {` A deload week (about 10% lighter, one fewer set) usually restarts progress. Turn on "Deload week" above when you're ready.`}
          </p>
        </div>
      )}
      {l.deload && (
        <div className="notice">
          <p className="small">
            {
              "Deload week is on. Weights are about 10% lighter with one fewer set. Finishing this workout resets the deload timer for "
            }
            {l.day}
            {"."}
          </p>
        </div>
      )}
      {i && (
        <section className="card summary" aria-live="polite">
          <h2 className="disp">
            {i.day}
            {" Logged"}
          </h2>
          <p className="small">
            {i.count}
            {" exercises, "}
            {i.sets}
            {" sets, "}
            {fmtThousands(i.vol)}
            {" lb moved."}
          </p>
          {i.coins && i.coins.total > 0 && (
            <p className="small coinline">
              <CoinIcon size={16} />
              <b>+{fmtThousands(i.coins.total)} coins</b>
              {(i.coins.ach || i.coins.medals) > 0 && (
                <span className="muted">
                  {" ("}
                  {[
                    i.coins.sets && `${i.coins.sets} from sets`,
                    i.coins.ach && `${i.coins.ach} from achievements`,
                    i.coins.medals && `${i.coins.medals} from medals`,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  {")"}
                </span>
              )}
            </p>
          )}
          {(i.ach || []).length > 0 && (
            <div className="unlocks">
              {i.ach.map((d) => (
                <span key={d.id} className="achchip">
                  <Trophy size={14} aria-hidden="true" />
                  {"Achievement unlocked: "}
                  {d.title}
                  {" (+"}
                  {d.pts}
                  {")"}
                </span>
              ))}
            </div>
          )}
          {i.unlocks.length > 0 && (
            <div className="unlocks">
              {i.unlocks.map((d, D) => (
                <span key={D} className={"medal m-" + d.tier}>
                  <Medal size={14} aria-hidden="true" />
                  {d.tier}
                  {": "}
                  {d.name}
                  {", "}
                  {d.label}
                </span>
              ))}
            </div>
          )}
          {i.prs && i.prs.length > 0 && (
            <React.Fragment>
              <p className="small strong prh">
                <Trophy size={15} aria-hidden="true" />
                New Personal Bests ({i.prs.length}
                {")"}
              </p>
              <ul className="prlist">
                {i.prs.map((d) => (
                  <li key={d.name} className="small">
                    <span className="strong">{d.name}</span> {describePR(d)}
                  </li>
                ))}
              </ul>
            </React.Fragment>
          )}
          <p className="small strong">What Changes Next Time</p>
          <ul className="nextlist">
            {i.next.map((d) => (
              <li key={d.name} className="small">
                <span>{d.name}</span>
                <span className={"nx k-" + d.kind}>{describeNext(d)}</span>
              </li>
            ))}
          </ul>
          <button className="btn sm ghost" onClick={() => r(null)}>
            Dismiss
          </button>
        </section>
      )}
      <div className="today-cards">
        {l.items.map((d, D) => (
          <ExerciseCard
            key={d.name + D}
            item={d}
            cfg={getExerciseConfig(d.name, t, l.day)}
            look={t.settings.weightLook || "plain"}
            tapeColor={t.settings.tapeColor || "#F4C20D"}
            note={(t.notes || {})[d.name]}
            noteEl={
              <ExerciseNote
                name={d.name}
                S={t}
                update={update}
                addClassName="btn ghost sm"
                addLabel="Add Note"
                addIcon={<Pencil size={14} aria-hidden="true" />}
                asButton
              />
            }
            onFreeze={() => {
              let was = getExerciseConfig(d.name, t).frozen;
              let started = d.sets.some((x) => x.done);
              update((st) => toggleFreeze(st, d.name));
              notify(
                started
                  ? "Saved. It takes effect from your next session."
                  : was
                    ? `${d.name} unfrozen.`
                    : `${d.name} frozen. It won't go up until you unfreeze it.`,
              );
            }}
            notify={notify}
            startRest={() => {
              if (t.settings.restOn === true) {
                unlockAudio();
                u(t.settings.rest);
              }
            }}
            onSets={(x) =>
              b((T) => ({
                ...T,
                items: T.items.map((E, I) =>
                  I === D
                    ? {
                        ...E,
                        sets: x,
                      }
                    : E,
                ),
              }))
            }
            onRemove={() =>
              b((x) => ({
                ...x,
                items: x.items.filter((T, E) => E !== D),
              }))
            }
          />
        ))}
      </div>
      <div className="card addrow">
        <label className="field grow">
          Add another exercise
          <select className="inp" value={c} onChange={(d) => W(d.target.value)}>
            <option value="">Choose one</option>
            {$.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button className="btn big" onClick={z}>
        Finish workout
      </button>
      <RunCard S={t} update={update} notify={notify} />
      {o > 0 && (
        <div className="rest" role="timer" aria-label="Rest timer">
          <Timer size={18} aria-hidden="true" />
          <span className="disp rest-n">
            {Math.floor(o / 60)}
            {":"}
            {pad2(o % 60)}
          </span>
          <span className="small grow">Rest</span>
          <button className="btn sm ghost light" onClick={() => u(0)}>
            Skip
          </button>
        </div>
      )}
    </div>
  );
}
