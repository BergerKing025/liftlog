import { useRef, useState } from "react";

// Drag to reorder a vertical list of string keys. Put `rowRef(key)` on each
// row, spread `grip(key)` on its drag handle, and use `order` and
// `offset(key)` while rendering. `onDrop(newOrder)` runs when the order
// changed.
export function useDragList(items, onDrop) {
  let refs = useRef({});
  let st = useRef(null);
  let [drag, setDrag] = useState(null);
  let order = drag ? drag.order : items;
  let grip = (key) => ({
    onPointerDown: (e) => {
      if (e.button != null && e.button !== 0) return;
      let el = refs.current[key];
      if (!el) return;
      e.preventDefault();
      let r = el.getBoundingClientRect();
      st.current = { key, grab: e.clientY - r.top, order: [...items], dy: 0 };
      setDrag({ key, order: [...items], dy: 0 });
      let move = (ev) => {
        let s = st.current;
        let row = refs.current[s.key];
        if (!row) return;
        let top = row.getBoundingClientRect().top - s.dy;
        let dy = ev.clientY - s.grab - top;
        let i = s.order.indexOf(s.key);
        let mid = (k) => {
          let b = refs.current[k].getBoundingClientRect();
          return { m: b.top + b.height / 2, h: b.height };
        };
        let prev = s.order[i - 1];
        let next = s.order[i + 1];
        let o = s.order;
        if (prev && refs.current[prev] && ev.clientY < mid(prev).m) {
          let h = mid(prev).h;
          o = [...o];
          [o[i - 1], o[i]] = [o[i], o[i - 1]];
          dy += h;
        } else if (next && refs.current[next] && ev.clientY > mid(next).m) {
          let h = mid(next).h;
          o = [...o];
          [o[i + 1], o[i]] = [o[i], o[i + 1]];
          dy -= h;
        }
        st.current = { ...s, order: o, dy };
        setDrag({ key: s.key, order: o, dy });
      };
      let up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        let s = st.current;
        st.current = null;
        setDrag(null);
        if (s && s.order.join("\u0000") !== items.join("\u0000"))
          onDrop(s.order);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    },
    className: "grip",
    "aria-label": "Drag to reorder",
  });
  let rowRef = (key) => (el) => {
    if (el) refs.current[key] = el;
    else delete refs.current[key];
  };
  let offset = (key) =>
    drag && drag.key === key
      ? {
          transform: `translateY(${drag.dy}px)`,
          zIndex: 3,
          position: "relative",
        }
      : undefined;
  let dragging = (key) => !!drag && drag.key === key;
  return { order, grip, rowRef, offset, dragging };
}
