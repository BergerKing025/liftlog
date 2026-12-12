import React from "react";
import { goBack, hrefFor, navigate, slugify } from "../../lib/router.js";
import { ChevronLeft } from "../../ui/icons.jsx";
import { NewExerciseForm } from "../settings/ExerciseManager.jsx";

export function NewExercisePage({
  routineSlug,
  S: t,
  update,
  notify,
  modal,
  onClose,
}) {
  let routine = routineSlug
    ? Object.keys(t.plan).find((r) => slugify(r) === routineSlug)
    : null;
  let back = () =>
    goBack(routine ? hrefFor.routine(routine) : hrefFor.tab("exercises"));
  let form = (
    <NewExerciseForm
      S={t}
      update={update}
      notify={notify}
      routine={routine}
      onCancel={modal ? onClose : back}
      onDone={(n) =>
        navigate(routine ? hrefFor.routine(routine) : hrefFor.exercise(n), {
          replace: true,
        })
      }
    />
  );
  if (modal) return form;
  return (
    <div className="stack">
      <button className="back" onClick={back}>
        <ChevronLeft size={20} aria-hidden="true" />
        {routine || "Exercises"}
      </button>
      <h1 className="disp page-title">New Exercise</h1>
      <section className="card">
        <NewExerciseForm
          S={t}
          update={update}
          notify={notify}
          routine={routine}
          onCancel={back}
          onDone={(n) =>
            navigate(routine ? hrefFor.routine(routine) : hrefFor.exercise(n), {
              replace: true,
            })
          }
        />
      </section>
    </div>
  );
}
