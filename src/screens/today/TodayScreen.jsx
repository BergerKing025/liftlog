import { GSelect } from "../../components/PixelSelect.jsx";
import React, { useEffect, useRef, useState } from "react";
import { Pencil } from "../../ui/icons.jsx";
import { chime, unlockAudio } from "../../lib/sound.js";
import { formatShortDate, pad2, today } from "../../lib/format.js";
import {
  buildDraft,
  buildDraftItem,
  draftHasProgress,
  finishWorkout,
  routineChoices,
  toggleFreeze,
} from "../../logic/draft.js";
import { allExerciseNames, getExerciseConfig } from "../../logic/exercises.js";
import { activeVacation, weeksSinceDeload } from "../../logic/schedule.js";
import { Confetti } from "./Confetti.jsx";
import { ExerciseCard } from "./ExerciseCard.jsx";
import { ExerciseNote } from "./ExerciseNote.jsx";
import { RunCard } from "./RunCard.jsx";
import { KaijuRecap } from "../kaiju/KaijuRecap.jsx";
import { GbaBar } from "../kaiju/KaijuHome.jsx";
import { TeamRow } from "../../components/TeamRow.jsx";

export function TodayScreen({ S: t, update, notify, userName }) {
  let l = t.draft;
  let [o, u] = useState(0);
  let [f, h] = useState(null);
  let [c, p] = useState("");
  let [C, k] = useState(null);
  let runTyped = useRef(false); // a run is typed in but not logged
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
    if (showRun && runTyped.current) {
      notify("Tap Log Run to save your run first, or clear it.");
      return;
    }
    let d = finishWorkout(t);
    if (!d) {
      notify("Mark at least one set done first.");
      return;
    }
    update(() => d.state);
    setKr(d.summary);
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
    if (d === "Run") {
      b((D) => ({ ...D, run: true }));
      return;
    }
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
  // Runs: on, they close every workout; off, one can be added from the menu.
  let runsOn = t.settings.runs !== false;
  let showRun = runsOn || !!l.run;
  if (!showRun) $ = [...$, "Run"].sort();
  // The deload switch only shows when an easier week is due (or is on).
  let deloadDue = !S && (N >= 8 || w >= 3);
  let desk = t.settings.layout === "desktop";
  return (
    <div className={"kj-gba me-gba today-gba" + (desk ? " desk" : "")}>
      {C && <Confetti key={C.id} count={C.count} />}
      {kr && (
        <KaijuRecap
          S={t}
          summary={kr}
          update={update}
          onDone={() => setKr(null)}
        />
      )}
      <GbaBar title={String(l.day || "TRAIN").toUpperCase()} menu />
      <div className="gba-win today-top">
        <div className="today-pills" role="tablist" aria-label="Choose workout">
          {routineChoices(t, l.day).map((d) => (
            <button
              key={d}
              role="tab"
              aria-selected={d === l.day}
              className={"today-pill" + (d === l.day ? " on" : "")}
              onClick={() => L(d)}
            >
              {String(d).toUpperCase()}
            </button>
          ))}
        </div>
        {(l.deload || deloadDue) && (
          <div className="today-meta">
            <button
              className={"today-deload" + (l.deload ? " on" : "")}
              role="switch"
              aria-checked={l.deload}
              onClick={U}
            >
              <span className="today-knob" />
              DELOAD WEEK
            </button>
          </div>
        )}
        <TeamRow S={t} label={false} center box={68} />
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
      {!l.deload && deloadDue && (
        <div className="notice">
          <p className="small">
            {N >= 8
              ? `It's been ${N} weeks since your last easier week on ${l.day}.`
              : `${w} exercises are stalled or capped.`}
            {` A deload week (about 10% lighter, one fewer set) usually restarts progress. Turn on Deload above when you're ready.`}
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
      <div className="today-cards">
        {l.items.map((d, D) => (
          <ExerciseCard
            key={d.name + D}
            item={d}
            cfg={getExerciseConfig(d.name, t, l.day)}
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
        {showRun && (
          <RunCard
            S={t}
            update={update}
            notify={notify}
            onTyped={(on) => (runTyped.current = on)}
            onRemove={
              runsOn ? null : () => b((D) => ({ ...D, run: undefined }))
            }
          />
        )}
      </div>
      <div className="gba-win today-add">
        <label className="field grow">
          Add another exercise
          <GSelect
            className="inp"
            value={c}
            onChange={(d) => W(d.target.value)}
          >
            <option value="">Choose one</option>
            {$.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </GSelect>
        </label>
      </div>
      <button className="gba-btn today-finish" onClick={z}>
        FINISH WORKOUT ▶
      </button>
      {o > 0 && (
        <div className="rest" role="timer" aria-label="Rest timer">
          <span className="rest-l">REST</span>
          <span className="rest-n">
            {Math.floor(o / 60)}
            {":"}
            {pad2(o % 60)}
          </span>
          <span className="rest-bar" aria-hidden="true">
            <i
              style={{
                width: Math.min(100, (o / (t.settings.rest || o)) * 100) + "%",
              }}
            />
          </span>
          <button className="gba-sbtn" onClick={() => u(0)}>
            SKIP
          </button>
        </div>
      )}
    </div>
  );
}
