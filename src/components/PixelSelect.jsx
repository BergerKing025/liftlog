import React, { useState } from "react";
import { GbaPopup } from "./GbaPopup.jsx";

// A GBA-style menu in place of the phone's own picker: a pixel button that
// opens a window of choices with a ▶ cursor on the current one.
export function PixelSelect({
  label,
  value,
  options,
  onChange,
  ariaLabel,
  disabled,
}) {
  const [open, setOpen] = useState(false);
  const cur = options.find(([k]) => k === value) || options[0];
  return (
    <div className="psel">
      {label && <span className="psel-l">{label}</span>}
      <button
        type="button"
        className="psel-btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={(ev) => {
          ev.preventDefault();
          setOpen(true);
        }}
      >
        <span>{cur[1]}</span>
        <span aria-hidden="true">▼</span>
      </button>
      {open && (
        <GbaPopup
          title={label || ariaLabel}
          label={label || ariaLabel || "Choose"}
          onClose={() => setOpen(false)}
        >
          <div className="psel-menu" role="listbox">
            {options.map(([k, text]) => (
              <button
                type="button"
                key={k}
                role="option"
                aria-selected={k === value}
                className={"psel-opt" + (k === value ? " on" : "")}
                onClick={(ev) => {
                  ev.preventDefault();
                  onChange(k);
                  setOpen(false);
                }}
              >
                <span className="psel-cur" aria-hidden="true">
                  {k === value ? "▶" : ""}
                </span>
                {text}
              </button>
            ))}
          </div>
        </GbaPopup>
      )}
    </div>
  );
}

// Drop-in for <select>: reads its <option> children and calls onChange with
// an event-like { target: { value } }, so callers need no changes.
function textOf(node) {
  if (node == null || node === false) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node.props) return textOf(node.props.children);
  return "";
}
function collect(children, out) {
  React.Children.forEach(children, (c) => {
    if (!c) return;
    if (c.type === React.Fragment) return collect(c.props.children, out);
    if (c.type === "option") {
      const text = textOf(c.props.children);
      const value = c.props.value !== undefined ? String(c.props.value) : text;
      out.push([value, text]);
    }
  });
  return out;
}
export function GSelect({
  value,
  onChange,
  children,
  disabled,
  "aria-label": aria,
}) {
  const options = collect(children, []);
  if (!options.length) return null;
  return (
    <PixelSelect
      label={null}
      ariaLabel={aria}
      disabled={disabled}
      value={value == null ? "" : String(value)}
      options={options}
      onChange={(v) => onChange && onChange({ target: { value: v } })}
    />
  );
}
