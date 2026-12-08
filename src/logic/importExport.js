import { pad2, parseDate } from "../lib/format.js";
import { runMinutes } from "./runs.js";

export function exportTSV(t) {
  let s = [
    "Date",
    "Exercise",
    "1 - Reps",
    "1 - Weight",
    "2 - Reps",
    "2 - Weight",
    "3 - Reps",
    "3 - Weight",
    "Run minutes",
  ].join("	");
  let n = [...t]
    .sort((a, l) => (a.date < l.date ? -1 : a.date > l.date ? 1 : 0))
    .map((a) => {
      let l = parseDate(a.date);
      let o = [`${l.getMonth() + 1}/${l.getDate()}/${l.getFullYear()}`, a.ex];
      for (let u = 0; u < 3; u++) {
        o.push(a.sets[u] ? a.sets[u].r : "", a.sets[u] ? a.sets[u].w : "");
      }
      o.push(
        a.ex === "Run" && a.sets[0] ? +runMinutes(a.sets[0]).toFixed(3) : "",
      );
      return o.join("	");
    });
  return [s, ...n].join(`
`);
}

export function parseImport(t) {
  let s = [];
  t.split(/\r?\n/).forEach((n, a) => {
    if (!n.trim()) {
      return;
    }
    let l = n.split("	").length > 2 ? n.split("	") : n.split(",");
    let o = null;
    let u = (l[0] || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (
      (u
        ? (o = `${u[3]}-${pad2(+u[1])}-${pad2(+u[2])}`)
        : /^\d{4}-\d{2}-\d{2}$/.test((l[0] || "").trim()) && (o = l[0].trim()),
      !o || !l[1] || !l[1].trim())
    ) {
      return;
    }
    let i = [];
    for (let r = 2; r + 1 < l.length + 1 && r < 8; r += 2) {
      let f = parseFloat(l[r]);
      let h = parseFloat(l[r + 1]);
      if (!isNaN(f) && f > 0) {
        i.push({
          r: f,
          w: isNaN(h) ? 0 : h,
        });
      }
    }
    if (i.length && l[1].trim() === "Run") {
      let r = parseFloat(l[8]);
      if (r > 0) {
        i[0].m = r;
      }
    }
    if (i.length) {
      s.push({
        date: o,
        ex: l[1].trim(),
        sets: i,
      });
    }
  });
  return s;
}
