import React from "react";
import { useEffect, useMemo, useState } from "react";

const CONFETTI_COLORS = [
  "var(--up)",
  "var(--hold)",
  "var(--tape)",
  "var(--down)",
  "var(--new)",
];

export function Confetti({ count = 40 }) {
  let [s, n] = useState(true);
  useEffect(() => {
    let l = setTimeout(() => n(false), 3600);
    return () => clearTimeout(l);
  }, []);
  let a = useMemo(
    () =>
      Array.from(
        {
          length: count,
        },
        (l, o) => {
          let u = Math.random() < 0.3;
          let i = 6 + Math.random() * 6;
          return {
            left: Math.random() * 100,
            delay: Math.random() * 0.6,
            dur: 2.2 + Math.random() * 1.4,
            w: i,
            h: u ? i : i * 1.6,
            dx: Math.round((Math.random() - 0.5) * 180),
            c: CONFETTI_COLORS[o % CONFETTI_COLORS.length],
            round: u,
          };
        },
      ),
    [count],
  );
  return s ? (
    <div className="confetti" aria-hidden="true">
      {a.map((l, o) => (
        <i
          key={o}
          style={{
            left: l.left + "%",
            width: l.w,
            height: l.h,
            background: l.c,
            borderRadius: l.round ? "50%" : 2,
            animationDelay: l.delay + "s",
            animationDuration: l.dur + "s",
            "--dx": l.dx + "px",
          }}
        />
      ))}
    </div>
  ) : null;
}
