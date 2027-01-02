import { GbaBar } from "../kaiju/KaijuHome.jsx";
import { goBack, hrefFor } from "../../lib/router.js";
import React, { useMemo } from "react";
import { today } from "../../lib/format.js";
import { weeklyWorkoutCounts } from "../../logic/schedule.js";
import { chartColors } from "../../styles/theme.js";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "../../ui/charts.jsx";
import { WorkoutCalendar } from "./WorkoutCalendar.jsx";

export function LogScreen({ S, update, dark, month }) {
  return (
    <div className="kj-gba me-gba log-gba">
      <GbaBar title="LOG" onBack={() => goBack(hrefFor.tab("me"))} />
      <WorkoutCalendar S={S} update={update} month={month} noTitle />
    </div>
  );
}

export function WeeklyWorkoutsCard({ S, dark, weeks = 8, fill }) {
  let a = chartColors(dark);
  let l = useMemo(
    () => weeklyWorkoutCounts(S, today(), weeks),
    [S.log, S.vacations, S.settings.weekStart, weeks],
  );
  return (
    <section className={"card" + (fill ? " fillcard" : "")}>
      <h2 className="disp">Workouts per Week</h2>
      <div
        className="wpw-chart"
        style={{
          width: "100%",
          height: fill ? "auto" : 150,
        }}
      >
        <div className="wpw-in">
          <ResponsiveContainer>
            <BarChart
              data={l}
              margin={{
                top: 8,
                right: 8,
                bottom: 0,
                left: -24,
              }}
            >
              <CartesianGrid stroke={a.grid} vertical={false} />
              <XAxis
                dataKey="week"
                tick={{
                  fontSize: 11,
                  fill: a.tick,
                }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                domain={[0, 5]}
                tick={{
                  fontSize: 11,
                  fill: a.tick,
                }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{
                  fill: a.cursor,
                }}
              />
              <Bar
                dataKey="sessions"
                name="Workouts"
                fill={a.bar}
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
