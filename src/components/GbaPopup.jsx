import React, { useEffect } from "react";

// A GBA-style popup: dims the screen and shows a cream window in the middle.
// Tapping outside or pressing Escape closes it.
export function GbaPopup({ title, onClose, children, label }) {
  useEffect(() => {
    const key = (ev) => ev.key === "Escape" && onClose && onClose();
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div
      className="gba-pop-back"
      onPointerDown={(ev) => {
        if (ev.target === ev.currentTarget && onClose) onClose();
      }}
    >
      <div
        className="gba-pop"
        role="dialog"
        aria-modal="true"
        aria-label={label || title}
      >
        {title && <div className="gba-pop-t">{title}</div>}
        {children}
      </div>
    </div>
  );
}
