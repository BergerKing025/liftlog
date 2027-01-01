import React, { useRef, useState, useEffect } from "react";
var Line = () => null;
var Bar = () => null;
var XAxis = () => null;
var YAxis = () => null;
var Tooltip = () => null;
var CartesianGrid = () => null;
function ResponsiveContainer({ children }) {
  let e = useRef(null);
  let [t, a] = useState(300);
  let [n, i] = useState(200);
  useEffect(() => {
    let u = e.current;
    if (!u) {
      return;
    }
    let o = () => {
      a(Math.max(120, u.clientWidth));
      i(Math.max(80, u.clientHeight));
    };
    o();
    let c;
    if (typeof ResizeObserver < "u") {
      c = new ResizeObserver(o);
      c.observe(u);
    }
    window.addEventListener("resize", o);
    return () => {
      if (c) {
        c.disconnect();
      }
      window.removeEventListener("resize", o);
    };
  }, []);
  return (
    <div
      ref={e}
      style={{
        width: "100%",
        height: "100%",
      }}
    >
      {React.cloneElement(children, {
        width: t,
        height: n,
      })}
    </div>
  );
}
var findChild = (l, e) => React.Children.toArray(l).find((t) => t.type === e);
var TICK_COLOR = "#5C6A62";
var GRID_COLOR = "#D3DAD4";
function chartLayout(l, e, t, a, n, i, u, o) {
  let c = o || 36;
  let f = 10;
  let p = 10;
  let b = 24;
  return {
    L: c,
    R: f,
    T: p,
    B: b,
    pw: l - c - f,
    ph: e - p - b,
  };
}
function LineChart({ data, width, height, children }) {
  let n = React.Children.toArray(children).filter((D) => D.type === Line);
  let i = findChild(children, XAxis);
  let u = findChild(children, YAxis);
  let o = findChild(children, CartesianGrid);
  let c = (o && o.props.stroke) || GRID_COLOR;
  let f = (i && i.props.tick && i.props.tick.fill) || TICK_COLOR;
  if (!n.length || !data || !data.length) {
    return null;
  }
  let p = i ? i.props.dataKey : "d";
  let b = data.flatMap((D) =>
    n.map((w) => D[w.props.dataKey]).filter((w) => typeof w == "number"),
  );
  let d = Math.min(...b);
  let v = Math.max(...b);
  let E;
  if (u && u.props.ticks && u.props.ticks.length > 1) {
    E = u.props.ticks;
    d = E[0];
    v = E[E.length - 1];
  } else {
    if (d === v) {
      d -= 1;
      v += 1;
    }
    let D = (v - d) * 0.12;
    d -= D;
    v += D;
    E = [0, 1, 2, 3].map((w) => d + ((v - d) * w) / 3);
  }
  let S =
    u && u.props.tickFormatter
      ? u.props.tickFormatter
      : (D) => String(+D.toFixed(2));
  let N = Math.max(...E.map((D) => String(S(D)).length));
  let {
    L,
    R,
    T: m,
    B: h,
    pw,
    ph,
  } = chartLayout(width, height, null, null, null, null, null, 14 + N * 7);
  // Points with `up` (a new working weight) get a dashed marker and a label
  // above the plot, so leave room for the label.
  let ups = data.some((D) => D.up != null);
  let upLabels = new Set();
  if (ups) {
    m += 16;
    ph -= 16;
  }
  let y = (D) =>
    L + (data.length === 1 ? pw / 2 : (D / (data.length - 1)) * pw);
  let A = (D) => m + ph - ((D - d) / (v - d)) * ph;
  let O = Math.max(1, Math.ceil(data.length / 5));
  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={n.map((D) => D.props.name).join(", ")}
    >
      {E.map((D, w) => (
        <g key={w}>
          <line
            x1={L}
            x2={width - R}
            y1={A(D)}
            y2={A(D)}
            stroke={c}
            strokeDasharray="4 4"
            strokeWidth="2"
          />
          <text
            x={L - 6}
            y={A(D) + 4}
            fontSize="9"
            fontFamily="Silkscreen, monospace"
            fill={f}
            textAnchor="end"
          >
            {S(D)}
          </text>
        </g>
      ))}
      {(() => {
        // Labels that would overlap are left off (lines stay). Newest first,
        // so the latest increase always keeps its label.
        let shown = new Set();
        let edge = Infinity;
        for (let w = data.length - 1; w >= 0; w--) {
          if (data[w].up == null) continue;
          let half = (String(data[w].up).length + 1) * 3.6 + 3;
          let x = Math.min(Math.max(y(w), L + half), width - R - half);
          if (x + half <= edge) {
            shown.add(w);
            edge = x - half - 4;
          }
        }
        upLabels = shown;
      })()}
      {data.map((D, w) =>
        D.up != null ? (
          <g key={"up" + w} className="ch-up">
            <line
              x1={y(w)}
              x2={y(w)}
              y1={m - 2}
              y2={m + ph}
              stroke="var(--tag-heavy)"
              strokeWidth="1.5"
              strokeDasharray="3 4"
              opacity="0.7"
            />
            {upLabels.has(w) && (
              <text
                x={Math.min(
                  Math.max(y(w), L + (String(D.up).length + 1) * 3.6 + 3),
                  width - R - (String(D.up).length + 1) * 3.6 - 3,
                )}
                y={m - 6}
                fontSize="11"
                fontWeight="700"
                fill="var(--tag-heavy)"
                textAnchor="middle"
              >
                {"↑" + D.up}
              </text>
            )}
            <line
              x1={y(w)}
              x2={y(w)}
              y1={m - 2}
              y2={m + ph}
              stroke="transparent"
              strokeWidth="14"
            />
            <title>{`${D[p]}: weight up to ${D.up} lb`}</title>
          </g>
        ) : null,
      )}
      {n.map((D, w) => {
        let x = D.props.dataKey;
        let T =
          D.props.stroke &&
          D.props.stroke !== "none" &&
          D.props.strokeWidth !== 0;
        let _ = data
          .map((q, ul) =>
            typeof q[x] == "number" ? `${y(ul)},${A(q[x])}` : null,
          )
          .filter(Boolean)
          .join(" ");
        let k = D.props.dot !== false;
        let B = (D.props.dot && D.props.dot.fill) || D.props.stroke;
        let J = (D.props.dot && D.props.dot.r) || 3.5;
        return (
          <g key={w}>
            {T && (
              <polyline
                points={_}
                fill="none"
                stroke={D.props.stroke}
                strokeWidth={D.props.strokeWidth || 2.5}
                strokeLinejoin="miter"
              />
            )}
            {k &&
              data.map((q, ul) =>
                typeof q[x] == "number" ? (
                  <rect
                    key={ul}
                    x={y(ul) - J}
                    y={A(q[x]) - J}
                    width={J * 2}
                    height={J * 2}
                    fill={q.deload ? "var(--card)" : B}
                    stroke={q.deload ? B : "none"}
                    strokeWidth={q.deload ? 2 : 0}
                  >
                    <title>{`${q[p]}: ${q[x]}${q.deload ? " (deload)" : ""}`}</title>
                  </rect>
                ) : null,
              )}
          </g>
        );
      })}
      {data.map((D, w) =>
        w % O === 0 ? (
          <text
            key={"x" + w}
            x={y(w)}
            y={height - 6}
            fontSize="9"
            fontFamily="Silkscreen, monospace"
            fill={f}
            textAnchor={
              y(w) < 24 ? "start" : y(w) > width - 24 ? "end" : "middle"
            }
          >
            {D[p]}
          </text>
        ) : null,
      )}
    </svg>
  );
}
function BarChart({ data, width, height, children }) {
  let n = findChild(children, Bar);
  let i = findChild(children, XAxis);
  let u = findChild(children, YAxis);
  let o = findChild(children, CartesianGrid);
  let c = (o && o.props.stroke) || GRID_COLOR;
  let f = (i && i.props.tick && i.props.tick.fill) || TICK_COLOR;
  if (!n || !data || !data.length) {
    return null;
  }
  let p = n.props.dataKey;
  let b = i ? i.props.dataKey : "week";
  let d = Math.max(
    u && u.props.domain ? u.props.domain[1] : 0,
    ...data.map((A) => A[p]),
    1,
  );
  let { L, R, T, B, pw, ph } = chartLayout(width, height);
  let m = (pw / data.length) * 0.6;
  let h = Math.max(1, Math.ceil((data.length * 50) / pw));
  let C = (A) => L + ((A + 0.5) / data.length) * pw;
  let M = (A) => T + ph - (A / d) * ph;
  let y = Array.from(
    {
      length: d + 1,
    },
    (A, O) => O,
  ).filter((A) => A % Math.ceil((d + 1) / 5) === 0);
  return (
    <svg width={width} height={height} role="img" aria-label={n.props.name}>
      {y.map((A) => (
        <g key={A}>
          <line x1={L} x2={width - R} y1={M(A)} y2={M(A)} stroke={c} />
          <text x={L - 6} y={M(A) + 4} fontSize="11" fill={f} textAnchor="end">
            {A}
          </text>
        </g>
      ))}
      {data.map((A, O) => (
        <g key={O}>
          <rect
            x={C(O) - m / 2}
            y={M(A[p])}
            width={m}
            height={Math.max(0, T + ph - M(A[p]))}
            fill={n.props.fill}
            rx="3"
          >
            <title>{`${A[b]}: ${A[p]}`}</title>
          </rect>
          {O % h === 0 && (
            <text
              x={C(O)}
              y={height - 6}
              fontSize="10.5"
              fill={f}
              textAnchor="middle"
            >
              {A[b]}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
export {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Line,
  BarChart,
  Bar,
};
