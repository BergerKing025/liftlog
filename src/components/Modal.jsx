import React, { useEffect } from "react";
import { X } from "../ui/icons.jsx";

// Centered dialog over the page (desktop). Closes on ×, Esc or a click
// outside the box.
export function Modal({ title, heading, onClose, children, wide, hideTitle }) {
  useEffect(() => {
    let k = (ev) => {
      if (ev.key === "Escape") onClose();
    };
    document.addEventListener("keydown", k);
    let prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div
      className="set-modal-bg"
      onMouseDown={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div
        className={"set-modal" + (wide ? " wide" : "")}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className={"modal-head" + (hideTitle ? " bare" : "")}>
          {!hideTitle && <h2 className="disp cat-title">{heading || title}</h2>}
          <button className="iconbtn" aria-label="Close" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
