export const pad2 = (t) => String(t).padStart(2, "0");

export const toISODate = (t) =>
  `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;

export const today = () => toISODate(new Date());

export const nowISO = () => new Date().toISOString();

export const parseDate = (t) => new Date(t + "T00:00:00");

export const daysBetween = (t, s) =>
  Math.round((parseDate(s) - parseDate(t)) / 86400000);

export const addDays = (t, s) => {
  let n = parseDate(t);
  n.setDate(n.getDate() + s);
  return toISODate(n);
};

export const formatShortDate = (t) =>
  parseDate(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

export const fmtNum = (t) =>
  t == null || t === "" || isNaN(t) ? "" : String(+Number(t).toFixed(2));

export const fmtThousands = (t) =>
  Number(t).toLocaleString("en-US", {
    maximumFractionDigits: 1,
  });

export const roundTo = (t, s) => Math.round(t / s) * s;

export const fmtSeconds = (t) => {
  t = Math.round(+t || 0);
  return t < 60 ? String(t) : Math.floor(t / 60) + ":" + pad2(t % 60);
};

export const fmtDuration = (t) =>
  +t < 60 ? fmtNum(t) + " sec" : fmtSeconds(t) + " min";

export const fmtHoldTimes = (t) => {
  let s = t.some((n) => n >= 60);
  return (
    t
      .map((n) =>
        s ? Math.floor(n / 60) + ":" + pad2(Math.round(n % 60)) : fmtNum(n),
      )
      .join(", ") + (s ? "" : " sec")
  );
};

const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10];

export const niceRound = (t) => {
  if (!(t > 0)) {
    return 0;
  }
  let s = Math.pow(10, Math.floor(Math.log10(t)));
  let n = t / s;
  let a = NICE_STEPS[0];
  NICE_STEPS.forEach((l) => {
    if (Math.abs(l - n) < Math.abs(a - n)) {
      a = l;
    }
  });
  return +(a * s).toPrecision(6);
};

export function niceTicks(t, s, n, a = 6) {
  if (!isFinite(t) || !isFinite(s)) {
    return [0, 1];
  }
  if (s <= t) {
    s = t + n;
  }
  let l = [];
  for (let f = -2; f <= 7; f++) {
    [1, 2, 2.5, 5].forEach((h) => {
      let c = h * Math.pow(10, f);
      if (c >= n - 1e-9) {
        l.push(c);
      }
    });
  }
  l.sort((f, h) => f - h);
  let o = l[l.length - 1];
  for (let f of l) {
    if (Math.ceil(s / f) - Math.floor(t / f) <= a - 1) {
      o = f;
      break;
    }
  }
  let u = Math.floor(t / o + 1e-9);
  let i = Math.ceil(s / o - 1e-9);
  let r = [];
  for (let f = u; f <= i; f++) {
    r.push(Math.round(f * o * 1000) / 1000);
  }
  return r.length >= 2 ? r : [r[0], r[0] + o];
}

export const fmtTotal = (t) =>
  Number.isInteger(+t) ? fmtThousands(t) : fmtNum(t);

export const formatLongDate = (t) =>
  parseDate(t).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
