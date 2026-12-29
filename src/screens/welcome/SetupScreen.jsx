import React, { useState } from "react";
import { SET_GOAL_PRESETS } from "../../constants.js";

const LEVELS = [
  ["Beginner", "New to lifting, or back after a long break"],
  ["Intermediate", "Training steadily for a year or more"],
  ["Advanced", "Several years of serious, planned training"],
];

const num = (v) => {
  let n = parseFloat(v);
  return isNaN(n) ? null : n;
};

// First run of a new account: who you are and how long you've trained.
// Sets the name, the profile used for strength medals, and weekly set goals.
export function SetupScreen({ onDone }) {
  let [name, setName] = useState("");
  let [sex, setSex] = useState("male");
  let [age, setAge] = useState("");
  let [ft, setFt] = useState("");
  let [inch, setInch] = useState("");
  let [lb, setLb] = useState("");
  let [level, setLevel] = useState("Beginner");
  let [busy, setBusy] = useState(false);
  let [tried, setTried] = useState(false);
  let ok = name.trim().length > 0;
  let start = async (e) => {
    e && e.preventDefault();
    setTried(true);
    if (!ok || busy) return;
    setBusy(true);
    let a = num(age);
    let f = num(ft);
    let i = num(inch);
    let w = num(lb);
    let profile = { sex };
    if (a >= 10 && a <= 100) profile.age = Math.round(a);
    if (f >= 3 && f <= 8)
      profile.heightIn = f * 12 + (i >= 0 && i < 12 ? i : 0);
    if (w >= 60 && w <= 500) profile.weight = w;
    await onDone({
      name: name.trim(),
      profile,
      goals: SET_GOAL_PRESETS[level],
    });
    setBusy(false);
  };
  return (
    <div className="setup">
      <form className="setup-in stack" onSubmit={start}>
        <div className="setup-head">
          <h1 className="disp">Welcome to LiftLog</h1>
          <p className="muted">
            A few details to set your starting targets and strength medals. You
            can change any of this later in Settings.
          </p>
        </div>
        <section className="card stack">
          <label className="field">
            <span>Your name</span>
            <input
              className="inp"
              maxLength={24}
              autoComplete="given-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="First name"
            />
          </label>
          {tried && !ok && (
            <p className="small strong bad-note" role="alert">
              Enter your name to continue.
            </p>
          )}
          <div className="field">
            <span>Sex</span>
            <div className="seg" role="group" aria-label="Sex">
              {[
                ["male", "Male"],
                ["female", "Female"],
              ].map(([k, l]) => (
                <button
                  type="button"
                  key={k}
                  className={"segb" + (sex === k ? " on" : "")}
                  aria-pressed={sex === k}
                  onClick={() => setSex(k)}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="hw-row">
            <label className="field age-field">
              <span>Age</span>
              <input
                className="inp w"
                inputMode="numeric"
                value={age}
                onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
              />
            </label>
            <div className="field">
              <span>Height</span>
              <div className="row height-row">
                <input
                  className="inp w"
                  inputMode="numeric"
                  aria-label="Height, feet"
                  value={ft}
                  onChange={(e) => setFt(e.target.value.replace(/\D/g, ""))}
                />
                <span className="muted small">ft</span>
                <input
                  className="inp w"
                  inputMode="decimal"
                  aria-label="Height, inches"
                  value={inch}
                  onChange={(e) =>
                    setInch(e.target.value.replace(/[^\d.]/g, ""))
                  }
                />
                <span className="muted small">in</span>
              </div>
            </div>
            <label className="field">
              <span>Weight (lb)</span>
              <input
                className="inp w bw-inp"
                inputMode="decimal"
                value={lb}
                onChange={(e) => setLb(e.target.value.replace(/[^\d.]/g, ""))}
              />
            </label>
          </div>
          <p className="muted small">
            Used to grade your lifts against strength standards. Leave any of
            them blank if you'd rather not say.
          </p>
        </section>
        <section className="card stack">
          <h2 className="disp">Experience</h2>
          <div className="setup-lvls" role="radiogroup" aria-label="Experience">
            {LEVELS.map(([k, d]) => (
              <button
                type="button"
                key={k}
                role="radio"
                aria-checked={level === k}
                className={"sub-plan" + (level === k ? " on" : "")}
                onClick={() => setLevel(k)}
              >
                <span className="sub-dot" aria-hidden="true" />
                <span className="sub-txt">
                  <span className="sub-name">{k}</span>
                  <span className="small muted">{d}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="muted small">
            Sets your weekly set goal for each muscle group.
          </p>
        </section>
        <button className="btn setup-go" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Start Logging"}
        </button>
      </form>
    </div>
  );
}
