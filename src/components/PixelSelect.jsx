import React, { useEffect, useRef, useState } from "react";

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
  const [place, setPlace] = useState({ up: false, max: 420 });
  const wrap = useRef(null);
  // Open upward when there's more room above (the tab bar covers the bottom).
  const toggle = () => {
    if (!open && wrap.current) {
      const r = wrap.current.getBoundingClientRect();
      const below = window.innerHeight - r.bottom - 100;
      const above = r.top - 90;
      const up = below < 260 && above > below;
      setPlace({ up, max: Math.max(160, Math.min(420, up ? above : below)) });
    }
    setOpen(!open);
  };
  useEffect(() => {
    if (!open) return;
    const off = (ev) => {
      if (wrap.current && !wrap.current.contains(ev.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, [open]);
  const cur = options.find(([k]) => k === value) || options[0];
  return (
    <div className="psel" ref={wrap}>
      {label && <span className="psel-l">{label}</span>}
      <button
        type="button"
        className="psel-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={(ev) => {
          ev.preventDefault();
          toggle();
        }}
      >
        <span>{cur[1]}</span>
        <span aria-hidden="true">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div
          className={"psel-menu" + (place.up ? " up" : "")}
          style={{ maxHeight: place.max }}
          role="listbox"
          aria-label={label || ariaLabel}
        >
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
