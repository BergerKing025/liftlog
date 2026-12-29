import React, { useEffect, useRef, useState } from "react";
import { Modal } from "../../components/Modal.jsx";
import {
  ArrowDown,
  ArrowUp,
  Grip,
  LayoutGrid,
  Plus,
  Trash2,
} from "../../ui/icons.jsx";

// Every widget the dashboard can show. "wide" ones read best in a wide
// slot but still work in a narrow one.
export const WIDGETS = {
  calendar: {
    title: "Calendar",
    desc: "Your workouts by month, with that month's totals and workouts per month.",
    wide: true,
  },
  activity: {
    title: "Activity",
    desc: "A year of workouts, runs and step goals at a glance.",
    wide: true,
  },
  fatigue: {
    title: "Muscle Fatigue",
    desc: "Which muscles are fresh or tired, and sets per muscle this week against your goals.",
    wide: true,
  },
  weight: {
    title: "Body Weight",
    desc: "Your weigh-ins over time, with a button to add one.",
  },
  steps: {
    title: "Steps",
    desc: "Daily steps from Apple Health against your step goal.",
  },
  medals: {
    title: "Medals",
    desc: "How many medals you have at each tier, and the five closest to the next one.",
  },
  records: {
    title: "Recent Records",
    desc: "Your latest records: new heaviest weights and more reps than ever at a weight.",
  },
};

// Column patterns for a row. Mobile always stacks.
export const LAYOUTS = {
  1: { n: 1, cols: "minmax(0,1fr)" },
  2: { n: 2, cols: "repeat(2,minmax(0,1fr))" },
  "2l": { n: 2, cols: "minmax(0,2fr) minmax(0,1fr)" },
  "2r": { n: 2, cols: "minmax(0,1fr) minmax(0,2fr)" },
  3: { n: 3, cols: "repeat(3,minmax(0,1fr))" },
};
const LAYOUT_GROUPS = [
  ["3 Widgets", ["3"]],
  ["2 Widgets", ["2", "2l", "2r"]],
  ["1 Widget", ["1"]],
];

let uid = () => Math.random().toString(36).slice(2, 8);

export const DEFAULT_DASH = () => [
  { id: uid(), layout: "2", w: ["weight", "steps"] },
  { id: uid(), layout: "1", w: ["calendar"] },
  { id: uid(), layout: "1", w: ["activity"] },
  { id: uid(), layout: "1", w: ["fatigue"] },
  { id: uid(), layout: "2", w: ["medals", "records"] },
];

// Clean up a saved layout: known layouts and widgets only, each widget once.
export function normalizeDash(rows) {
  if (!Array.isArray(rows)) return DEFAULT_DASH();
  let seen = new Set();
  return rows
    .filter((r) => r && LAYOUTS[r.layout])
    .map((r) => {
      let n = LAYOUTS[r.layout].n;
      let w = Array.from({ length: n }, (_, i) => {
        let id = (r.w || [])[i];
        if (!WIDGETS[id] || seen.has(id)) return null;
        seen.add(id);
        return id;
      });
      return { id: r.id || uid(), layout: r.layout, w };
    });
}

const layoutFor = (n) => (n >= 3 ? "3" : n === 2 ? "2" : "1");

// A small picture of a layout, like the slots it makes.
function LayoutPic({ k }) {
  return (
    <span className="dl-pic" style={{ gridTemplateColumns: LAYOUTS[k].cols }}>
      {Array.from({ length: LAYOUTS[k].n }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}

function LayoutMenu({ row, onLayout, onAdd, onClose, anchor }) {
  let ref = useRef(null);
  useEffect(() => {
    let off = (ev) => {
      if (
        ref.current &&
        !ref.current.contains(ev.target) &&
        !anchor.contains(ev.target)
      )
        onClose();
    };
    let esc = (ev) => ev.key === "Escape" && onClose();
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [onClose, anchor]);
  return (
    <div className="dl-menu" ref={ref} role="dialog" aria-label="Row layout">
      <h3>New Row</h3>
      <div className="dl-addrow">
        <button onClick={() => onAdd(0)}>
          <ArrowUp size={16} aria-hidden="true" /> Add Above
        </button>
        <button onClick={() => onAdd(1)}>
          <ArrowDown size={16} aria-hidden="true" /> Add Below
        </button>
      </div>
      <h3>Row Layout</h3>
      <p className="muted small">
        Rows stack into one column on small screens.
      </p>
      <div className="dl-groups">
        {LAYOUT_GROUPS.map(([label, keys]) => (
          <div key={label} className="dl-group">
            <span className="dl-gl">{label}</span>
            {keys.map((k) => (
              <button
                key={k}
                className={"dl-opt" + (row.layout === k ? " on" : "")}
                aria-pressed={row.layout === k}
                onClick={() => onLayout(k)}
              >
                <LayoutPic k={k} />
                <span className="dl-radio" />
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// Pick a widget for an empty slot, with a live preview.
function AddWidget({ rows, render, onPick, onClose }) {
  let placed = new Set(rows.flatMap((r) => r.w).filter(Boolean));
  let ids = Object.keys(WIDGETS);
  let [sel, setSel] = useState(ids.find((k) => !placed.has(k)) || ids[0]);
  let w = WIDGETS[sel];
  return (
    <Modal title="Add a Widget" wide onClose={onClose}>
      <div className="aw">
        <nav className="aw-list" aria-label="Widgets">
          {ids.map((k) => (
            <button
              key={k}
              className={"aw-item" + (k === sel ? " on" : "")}
              onClick={() => setSel(k)}
            >
              <span>{WIDGETS[k].title}</span>
              {placed.has(k) && <span className="aw-tag">On dashboard</span>}
            </button>
          ))}
        </nav>
        <div className="aw-main">
          <h3 className="disp">{w.title}</h3>
          <p className="muted">
            {w.desc}
            {w.wide && " Best in a wide slot."}
          </p>
          <div className="aw-prev" aria-hidden="true" inert="">
            <div className="dash-slot">{render(sel)}</div>
          </div>
          <button className="btn aw-go" onClick={() => onPick(sel)}>
            {placed.has(sel) ? "Move Here" : "Add Widget"}
            <Plus size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </Modal>
  );
}

// The dashboard: rows of widgets. In edit mode rows and widgets can be
// dragged, rows get a layout, and empty slots take a new widget.
export function Dashboard({ rows, setRows, render, editing }) {
  let [menu, setMenu] = useState(null); // { id, el }
  let [adding, setAdding] = useState(null); // { r, s }
  let [drag, setDrag] = useState(null); // { type: "w", r, s } | { type: "r", r }
  let [over, setOver] = useState(null); // slot key "r:s" or row key "r:before"

  if (!editing) {
    return rows.map((row) => {
      let w = row.w.filter(Boolean);
      if (!w.length) return null;
      let layout =
        w.length === LAYOUTS[row.layout].n ? row.layout : layoutFor(w.length);
      return (
        <div
          key={row.id}
          className="dash-row"
          style={{ gridTemplateColumns: LAYOUTS[layout].cols }}
        >
          {w.map((id) => (
            <div key={id} className="dash-slot">
              {render(id)}
            </div>
          ))}
        </div>
      );
    });
  }

  let edit = (fn) => setRows(fn(rows.map((r) => ({ ...r, w: [...r.w] }))));
  let setLayout = (ri, k) =>
    edit((rs) => {
      let r = rs[ri];
      let n = LAYOUTS[k].n;
      let w = r.w.filter(Boolean);
      let keep = w.slice(0, n);
      let rest = w.slice(n);
      rs[ri] = {
        ...r,
        layout: k,
        w: [...keep, ...Array(n - keep.length).fill(null)],
      };
      // Widgets that no longer fit move to a new row below, not off the page.
      if (rest.length)
        rs.splice(ri + 1, 0, {
          id: uid(),
          layout: layoutFor(rest.length),
          w: rest,
        });
      return rs;
    });
  let addRow = (ri, after) =>
    edit((rs) => {
      rs.splice(ri + after, 0, { id: uid(), layout: "2", w: [null, null] });
      return rs;
    });
  let removeRow = (ri) => edit((rs) => rs.filter((_, i) => i !== ri));
  let moveRow = (from, to) =>
    edit((rs) => {
      let [r] = rs.splice(from, 1);
      rs.splice(to > from ? to - 1 : to, 0, r);
      return rs;
    });
  let removeWidget = (ri, si) =>
    edit((rs) => {
      rs[ri].w[si] = null;
      return rs;
    });
  let swap = (a, b) =>
    edit((rs) => {
      let x = rs[a.r].w[a.s];
      rs[a.r].w[a.s] = rs[b.r].w[b.s];
      rs[b.r].w[b.s] = x;
      return rs;
    });
  let place = (id, ri, si) =>
    edit((rs) => {
      rs.forEach((r) => (r.w = r.w.map((x) => (x === id ? null : x))));
      rs[ri].w[si] = id;
      return rs;
    });
  let endDrag = () => {
    setDrag(null);
    setOver(null);
  };

  return (
    <>
      {rows.map((row, ri) => (
        <div
          key={row.id}
          className={
            "dash-group" +
            (drag && drag.type === "r" && drag.r === ri ? " dragging" : "") +
            (over === ri + ":before" ? " drop-before" : "") +
            (over === ri + ":after" ? " drop-after" : "")
          }
          onDragOver={(ev) => {
            if (!drag || drag.type !== "r") return;
            ev.preventDefault();
            let b = ev.currentTarget.getBoundingClientRect();
            setOver(
              ri + (ev.clientY < b.top + b.height / 2 ? ":before" : ":after"),
            );
          }}
          onDrop={(ev) => {
            if (!drag || drag.type !== "r") return;
            ev.preventDefault();
            let b = ev.currentTarget.getBoundingClientRect();
            let to = ev.clientY < b.top + b.height / 2 ? ri : ri + 1;
            if (to !== drag.r && to !== drag.r + 1) moveRow(drag.r, to);
            endDrag();
          }}
        >
          <div
            className="dash-gbar"
            draggable
            onDragStart={(ev) => {
              ev.dataTransfer.effectAllowed = "move";
              ev.dataTransfer.setData("text/plain", "row");
              setDrag({ type: "r", r: ri });
            }}
            onDragEnd={endDrag}
          >
            <span className="dash-grip" title="Drag to move this row">
              <Grip size={18} aria-hidden="true" />
            </span>
            <button
              className={"dash-tb" + (menu && menu.id === row.id ? " on" : "")}
              onClick={(ev) =>
                setMenu(
                  menu && menu.id === row.id
                    ? null
                    : { id: row.id, el: ev.currentTarget },
                )
              }
              aria-expanded={!!(menu && menu.id === row.id)}
            >
              Layout <LayoutGrid size={16} aria-hidden="true" />
            </button>
            <span className="dash-move">
              <button
                className="dash-tb icon"
                aria-label="Move row up"
                disabled={ri === 0}
                onClick={() => moveRow(ri, ri - 1)}
              >
                <ArrowUp size={16} aria-hidden="true" />
              </button>
              <button
                className="dash-tb icon"
                aria-label="Move row down"
                disabled={ri === rows.length - 1}
                onClick={() => moveRow(ri, ri + 2)}
              >
                <ArrowDown size={16} aria-hidden="true" />
              </button>
            </span>
            <button className="dash-tb dash-rm" onClick={() => removeRow(ri)}>
              Remove <Trash2 size={16} aria-hidden="true" />
            </button>
            {menu && menu.id === row.id && (
              <LayoutMenu
                row={row}
                anchor={menu.el}
                onClose={() => setMenu(null)}
                onLayout={(k) => setLayout(ri, k)}
                onAdd={(after) => {
                  addRow(ri, after);
                  setMenu(null);
                }}
              />
            )}
          </div>
          <div
            className="dash-row"
            style={{ gridTemplateColumns: LAYOUTS[row.layout].cols }}
          >
            {row.w.map((id, si) => {
              let key = ri + ":" + si;
              let dropOk =
                drag && drag.type === "w" && !(drag.r === ri && drag.s === si);
              let common = {
                onDragOver: (ev) => {
                  if (!dropOk) return;
                  ev.preventDefault();
                  ev.stopPropagation();
                  setOver(key);
                },
                onDragLeave: () => over === key && setOver(null),
                onDrop: (ev) => {
                  if (!dropOk) return;
                  ev.preventDefault();
                  ev.stopPropagation();
                  swap(drag, { r: ri, s: si });
                  endDrag();
                },
              };
              if (!id)
                return (
                  <button
                    key={"e" + si}
                    className={"dash-empty" + (over === key ? " over" : "")}
                    onClick={() => setAdding({ r: ri, s: si })}
                    {...common}
                  >
                    <Plus size={20} aria-hidden="true" />
                    <span>Add Widget</span>
                  </button>
                );
              return (
                <div
                  key={id}
                  className={
                    "dash-frame" +
                    (over === key ? " over" : "") +
                    (drag && drag.type === "w" && drag.r === ri && drag.s === si
                      ? " dragging"
                      : "")
                  }
                  {...common}
                >
                  <div
                    className="dash-fbar"
                    draggable
                    onDragStart={(ev) => {
                      ev.stopPropagation();
                      ev.dataTransfer.effectAllowed = "move";
                      ev.dataTransfer.setData("text/plain", id);
                      setDrag({ type: "w", r: ri, s: si });
                    }}
                    onDragEnd={endDrag}
                  >
                    <span className="dash-grip" title="Drag to another slot">
                      <Grip size={16} aria-hidden="true" />
                    </span>
                    <span className="dash-fname">{WIDGETS[id].title}</span>
                    <button
                      className="dash-tb dash-rm"
                      onClick={() => removeWidget(ri, si)}
                    >
                      Remove <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="dash-slot" inert="">
                    {render(id)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <button className="dash-addrow" onClick={() => addRow(rows.length, 0)}>
        <Plus size={18} aria-hidden="true" /> Add Row
      </button>
      {adding && (
        <AddWidget
          rows={rows}
          render={render}
          onClose={() => setAdding(null)}
          onPick={(id) => {
            place(id, adding.r, adding.s);
            setAdding(null);
          }}
        />
      )}
    </>
  );
}
