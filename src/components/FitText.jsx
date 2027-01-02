import React, { useLayoutEffect, useRef } from "react";

// Text that sizes itself to the room it has. It stays on one line for as long
// as it can without going under `oneLine` px; longer names wrap to two lines
// at the largest size that fits. The CSS font size is the starting point.
export function FitText({ children, oneLine = 13, twoLineMax = 16, min = 9 }) {
  let ref = useRef(null);
  useLayoutEffect(() => {
    let el = ref.current;
    if (!el) return;
    let box = el.parentElement;
    let fit = () => {
      let st = el.style;
      st.fontSize = "";
      st.whiteSpace = "nowrap";
      st.display = "inline-block";
      st.overflowWrap = "normal";
      let cs = getComputedStyle(box);
      let room =
        box.clientWidth -
        parseFloat(cs.paddingLeft) -
        parseFloat(cs.paddingRight);
      if (!(room > 0)) return;
      let max = Math.round(parseFloat(getComputedStyle(el).fontSize));
      for (let s = max; s >= Math.min(oneLine, max); s--) {
        st.fontSize = s + "px";
        if (el.offsetWidth <= room) return;
      }
      st.whiteSpace = "normal";
      st.display = "block";
      for (let s = Math.min(twoLineMax, max); s >= min; s--) {
        st.fontSize = s + "px";
        let line = parseFloat(getComputedStyle(el).lineHeight) || s * 1.3;
        if (el.scrollWidth <= room + 1 && el.offsetHeight < line * 2.5) return;
      }
      st.overflowWrap = "anywhere";
    };
    fit();
    let live = true;
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(() => live && fit());
    let w = box.clientWidth;
    let ro = new ResizeObserver(() => {
      if (box.clientWidth === w) return;
      w = box.clientWidth;
      fit();
    });
    ro.observe(box);
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [children, oneLine, twoLineMax, min]);
  return (
    <span ref={ref} className="fit-text">
      {children}
    </span>
  );
}
