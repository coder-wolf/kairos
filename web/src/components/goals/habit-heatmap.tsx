"use client";

import * as React from "react";
import type { HabitHeatmapDay } from "@/lib/goals";
import { cn, formatDuration } from "@/lib/utils";

function heatCellStyle(day: HabitHeatmapDay): React.CSSProperties {
  if (!day.active) {
    if (day.isFuture || !day.scheduled) {
      return {
        background: "transparent",
        boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--border) 70%, transparent)",
      };
    }
    return { background: "var(--surface-2)" };
  }
  if (day.seconds <= 0) return { background: "var(--surface-2)" };
  const mix = day.level === 4 ? 88 : day.level === 3 ? 64 : day.level === 2 ? 42 : 22;
  return { background: `color-mix(in srgb, var(--success) ${mix}%, var(--surface))` };
}

function heatLegendMix(level: 0 | 1 | 2 | 3 | 4) {
  if (level === 0) return "var(--surface-2)";
  const mix = level === 4 ? 88 : level === 3 ? 64 : level === 2 ? 42 : 22;
  return `color-mix(in srgb, var(--success) ${mix}%, var(--surface))`;
}

export function HabitHeatmap({
  days,
  className,
}: {
  days: HabitHeatmapDay[];
  className?: string;
}) {
  return (
    <div className={cn("grid w-max grid-flow-col grid-rows-7 gap-[2px] sm:gap-[3px]", className)}>
      {days.map((day) => (
        <span
          key={day.key}
          title={
            day.active
              ? `${day.label} · ${formatDuration(day.seconds)}${day.percent > 0 ? ` · ${Math.round(day.percent)}% of pace` : ""}`
              : `${day.label} · ${day.isFuture ? "upcoming" : "no time"}`
          }
          className={cn(
            "h-[7px] w-[7px] rounded-[2px] sm:h-2.5 sm:w-2.5",
            day.isToday && "ring-1 ring-primary ring-offset-1 ring-offset-surface",
          )}
          style={heatCellStyle(day)}
        />
      ))}
    </div>
  );
}

export function HabitHeatmapLegend() {
  return (
    <div className="flex items-center gap-1 text-[8px] font-medium text-muted-2">
      <span>Less</span>
      {([0, 1, 2, 3, 4] as const).map((level) => (
        <span
          key={level}
          className="h-2 w-2 rounded-[2px]"
          style={{ background: heatLegendMix(level) }}
        />
      ))}
      <span>More</span>
    </div>
  );
}
