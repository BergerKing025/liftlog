import React from "react";
import { fmtNum } from "../lib/format.js";

export function Switch({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!on}
      aria-label={label}
      className={"sw" + (on ? " on" : "")}
      onClick={() => onChange(!on)}
    />
  );
}

export function SwitchRow({ label, on, onChange }) {
  return (
    <div className="swrow">
      <span>{label}</span>
      <Switch on={on} onChange={onChange} label={label} />
    </div>
  );
}

// − value + with clamping.
export function Stepper({
  label,
  hideLabel,
  value,
  min,
  max,
  step = 1,
  onChange,
  show,
}) {
  let set = (v) => {
    let n = Math.round(Math.min(max, Math.max(min, v)) * 100) / 100;
    if (n !== value) onChange(n);
  };
  return (
    <div className="stepper-f">
      {!hideLabel && <span className="lbl">{label}</span>}
      <div className="stepper">
        <button
          type="button"
          aria-label={"Less " + label}
          disabled={value <= min}
          onClick={() => set(value - step)}
        >
          {"−"}
        </button>
        <b>{show ? show(value) : fmtNum(value)}</b>
        <button
          type="button"
          aria-label={"More " + label}
          disabled={value >= max}
          onClick={() => set(value + step)}
        >
          +
        </button>
      </div>
    </div>
  );
}
