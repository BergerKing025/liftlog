import React from "react";
import { fmtTotal, formatLongDate } from "../../lib/format.js";
import {
  Activity,
  BarChart,
  Check,
  Layers,
  Dumbbell,
  Footprints,
  Lock,
  Medal,
  RotateCcw,
  Scale,
  Sparkles,
  Timer,
  TrendingUp,
  Trophy,
} from "../../ui/icons.jsx";

const ACHIEVEMENT_ICONS = {
  Dumbbell: Dumbbell,
  TrendingUp: TrendingUp,
  Medal: Medal,
  Check: Check,
  Timer: Timer,
  Scale: Scale,
  Trophy: Trophy,
  Activity: Activity,
  Sparkles: Sparkles,
  RotateCcw: RotateCcw,
  Layers: Layers,
  BarChart: BarChart,
  Footprints: Footprints,
};

export function AchievementCard({ a: t }) {
  let s = t.secret && !t.unlocked;
  let Icon = s ? Lock : ACHIEVEMENT_ICONS[t.icon] || Trophy;
  let a = t.target > 0 ? Math.max(0, Math.min(1, t.cur / t.target)) : 0;
  return (
    <section
      className={"card ach" + (t.unlocked ? " on" : "")}
      aria-label={s ? "Secret achievement" : t.title}
    >
      <span className="ach-badge" aria-hidden="true">
        <Icon size={22} />
      </span>
      <div className="ach-body">
        <div className="ach-top">
          <h3 className="disp ach-title">
            {s ? "Secret achievement" : t.title}
          </h3>
          <span className="ach-pts small strong">{t.pts}</span>
        </div>
        <p className="small">
          {s ? "Keep training to find out what this one is." : t.desc}
        </p>
        {t.unlocked ? (
          <p className="muted small">
            {t.flavor}
            {t.date ? ` Unlocked ${formatLongDate(t.date)}.` : ""}
          </p>
        ) : (
          !s &&
          t.unit && (
            <React.Fragment>
              <div
                className="prog"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(a * 100)}
              >
                <div
                  className="prog-f"
                  style={{
                    width: a * 100 + "%",
                  }}
                />
              </div>
              <p className="muted small">
                {fmtTotal(t.cur)}
                {" of "}
                {fmtTotal(t.target)} {t.unit}
              </p>
            </React.Fragment>
          )
        )}
      </div>
    </section>
  );
}
