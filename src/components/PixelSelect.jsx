import React, { useEffect, useRef, useState } from "react";

// A GBA-style menu in place of the phone's own picker: a pixel button that
// opens a window of choices with a ▶ cursor on the current one.
export function PixelSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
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
        onClick={() => setOpen(!open)}
      >
        <span>{cur[1]}</span>
        <span aria-hidden="true">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="psel-menu" role="listbox" aria-label={label}>
          {options.map(([k, text]) => (
            <button
              type="button"
              key={k}
              role="option"
              aria-selected={k === value}
              className={"psel-opt" + (k === value ? " on" : "")}
              onClick={() => {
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
