import React from "react";
import { useEffect, useState } from "react";

export function ExerciseNote({
  name,
  S,
  update,
  addClassName = "link",
  addLabel = "Add note",
  addIcon = null,
  asButton = false,
}) {
  let a = (S.notes || {})[name] || "";
  let [l, o] = useState(false);
  let [u, i] = useState(a);
  useEffect(() => {
    i(a);
  }, [a, name]);
  let r = () => {
    let f = u.trim().slice(0, 300);
    update((h) => {
      let c = {
        ...(h.notes || {}),
      };
      if (f) {
        c[name] = f;
      } else {
        delete c[name];
      }
      return {
        ...h,
        notes: c,
      };
    });
    o(false);
  };
  return l ? (
    <div className="noteedit">
      <textarea
        className="inp ta"
        rows={3}
        maxLength={300}
        value={u}
        onChange={(f) => i(f.target.value)}
        placeholder="Seat height, grip, form cues"
        aria-label={`Note for ${name}`}
      />
      <div className="row">
        <button className="btn sm" onClick={r}>
          Save Note
        </button>
        <button
          className="btn sm ghost"
          onClick={() => {
            i(a);
            o(false);
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  ) : asButton ? (
    <button className={addClassName} onClick={() => o(true)}>
      {addIcon}
      {a ? "Edit Note" : addLabel}
    </button>
  ) : a ? (
    <p className="usernote small">
      <span className="strong">Note:</span> {a}{" "}
      <button className="link" onClick={() => o(true)}>
        Edit
      </button>
    </p>
  ) : (
    <button className={addClassName} onClick={() => o(true)}>
      {addIcon}
      {addLabel}
    </button>
  );
}

// Just the note text, for showing a note above its Edit Note button.
export const NoteText = ({ text }) =>
  text ? (
    <p className="usernote small">
      <span className="strong">Note:</span> {text}
    </p>
  ) : null;
