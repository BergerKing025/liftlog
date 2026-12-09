import React from "react";
import { useEffect, useState } from "react";

export function CommitField({
  label,
  value,
  parse,
  show,
  onCommit,
  placeholder,
  inputMode = "decimal",
}) {
  let [i, r] = useState(value == null ? "" : show(value));
  useEffect(() => {
    r(value == null ? "" : show(value));
  }, [value]);
  return (
    <label className="field">
      {label}
      <input
        className="inp"
        inputMode={inputMode}
        placeholder={placeholder}
        value={i}
        onChange={(h) => r(h.target.value)}
        onBlur={() => {
          let h = i.trim();
          if (!h) {
            onCommit(null);
            return;
          }
          let c = parse(h);
          if (c > 0) {
            onCommit(c);
            r(show(c));
          } else {
            r(value == null ? "" : show(value));
          }
        }}
        onKeyDown={(h) => {
          if (h.key === "Enter") {
            h.currentTarget.blur();
          }
        }}
      />
    </label>
  );
}

export function NumberInput({
  value,
  onCommit,
  min = 0,
  max = 1e9,
  className = "inp",
  inputMode = "numeric",
  ...u
}) {
  let [i, r] = useState(String(value));
  useEffect(() => {
    r((h) => (parseFloat(h) === value ? h : String(value)));
  }, [value]);
  let f = (h) => !isNaN(h) && h >= min && h <= max;
  return (
    <input
      className={className}
      inputMode={inputMode}
      value={i}
      {...u}
      onChange={(h) => {
        // Numbers only: digits, plus one decimal point for decimal fields.
        let c = h.target.value.replace(
          inputMode === "decimal" ? /[^0-9.]/g : /[^0-9]/g,
          "",
        );
        if (inputMode === "decimal") {
          let dot = c.indexOf(".");
          if (dot >= 0) {
            c = c.slice(0, dot + 1) + c.slice(dot + 1).replace(/\./g, "");
          }
        }
        r(c);
        let p = parseFloat(c);
        if (f(p)) {
          onCommit(p);
        }
      }}
      onBlur={() => {
        let h = parseFloat(i);
        r(f(h) ? String(h) : String(value));
      }}
    />
  );
}

export function NumberField({
  label,
  value,
  onCommit,
  min,
  max,
  inputMode = "numeric",
}) {
  let [u, i] = useState(String(value));
  useEffect(() => {
    i((f) => (parseFloat(f) === value ? f : String(value)));
  }, [value]);
  let r = (f) => {
    let h = parseFloat(f);
    if (!isNaN(h) && h >= min && h <= max) {
      onCommit(h);
    }
  };
  return (
    <label className="field">
      {label}
      <input
        className="inp"
        inputMode={inputMode}
        value={u}
        onChange={(f) => {
          i(f.target.value);
          r(f.target.value);
        }}
        onBlur={() => i(String(value))}
      />
    </label>
  );
}
