"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Flame } from "lucide-react";
import type { Goal, Item } from "@prisma/client";
import type { StreakSummary } from "@/lib/goals";
import { cn, formatDuration, pluralize } from "@/lib/utils";
import { useStoredState } from "@/components/dashboard/use-stored-state";
import {
  MonthlyRhythmLegend,
  monthlyCellTone,
  type MonthlyRhythmDay,
} from "@/components/goals/monthly-rhythm-grid";

type HabitEntry = {
  goal: Goal & { item: Item };
  streak: StreakSummary;
  cells: Record<string, { seconds: number; scheduled: boolean; active: boolean }>;
  expectedDailySeconds: number;
  monthSeconds: number;
};

const INITIAL_VISIBLE = 5;

function dayCellStyle(
  day: MonthlyRhythmDay,
  cell: { seconds: number; scheduled: boolean; active: boolean } | undefined,
  expectedDailySeconds: number,
): React.CSSProperties {
  const active = cell?.active ?? false;
  const scheduled = cell?.scheduled ?? true;
  const seconds = cell?.seconds ?? 0;
  const tone = monthlyCellTone(seconds, expectedDailySeconds);
  return {
    background: active ? tone.background : scheduled && !day.isFuture ? "var(--surface-2)" : "transparent",
    border:
      !scheduled && !active
        ? "1px dashed color-mix(in srgb, var(--border) 80%, transparent)"
        : undefined,
    opacity: day.isFuture ? 0.35 : 1,
  };
}

export function HabitHistoryGrid({
  entries,
  days,
  monthLabel,
}: {
  entries: HabitEntry[];
  days: MonthlyRhythmDay[];
  monthLabel: string;
}) {
  const [expanded, setExpanded] = useStoredState("kairos:dashboard:habits-expanded", false);
  const visible = expanded ? entries : entries.slice(0, INITIAL_VISIBLE);

  if (entries.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-xs text-muted">
        Daily and weekly goals build streaks here once you have a few.
      </p>
    );
  }

  return (
    <div className="pb-2 pt-2">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2 px-3">
        <div className="flex items-baseline gap-2">
          <span className="text-[11px] font-extrabold tracking-[-0.01em]">Daily rhythm</span>
          <span className="text-[10px] font-medium text-muted-2">{monthLabel}</span>
        </div>
        <MonthlyRhythmLegend />
      </div>

      <div className="divide-y divide-border/50">
        {visible.map(({ goal, streak, cells, expectedDailySeconds, monthSeconds }) => (
          <div key={goal.id} className="px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <Link
                href={`/goals/${goal.id}`}
                className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold hover:text-primary"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: goal.item?.color ?? "var(--primary)" }}
                />
                <span className="truncate">{goal.name}</span>
              </Link>
              <span className="flex shrink-0 items-center gap-2 text-[9px] font-medium text-muted-2">
                <span className="inline-flex items-center gap-1 font-bold text-warning">
                  <Flame className="h-2.5 w-2.5" />
                  {streak.current}
                  <span className="text-[8px] font-medium uppercase tracking-wide text-muted-2">
                    {pluralize(streak.current, goal.periodType === "DAILY" ? "day" : "week")}
                  </span>
                </span>
                <span className="font-semibold tabular-nums text-muted">{formatDuration(monthSeconds)}</span>
              </span>
            </div>

            <div
              className="mt-2 grid gap-[2px] sm:gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
            >
              {days.map((day) => {
                const cell = cells[day.key];
                const active = cell?.active ?? false;
                const seconds = cell?.seconds ?? 0;
                return (
                  <span
                    key={day.key}
                    title={active ? `${day.key} · ${formatDuration(seconds)}` : `${day.key} · no time`}
                    className={cn(
                      "aspect-square w-full rounded-[2px] transition-colors sm:rounded-[3px]",
                      day.isToday && "ring-2 ring-primary/45 ring-offset-1 ring-offset-surface",
                    )}
                    style={dayCellStyle(day, cell, expectedDailySeconds)}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-1 pt-2 text-[9px] text-muted-2">
        <span>
          {entries.length} {pluralize(entries.length, "habit")} · each cell is one day · pace is the daily share of each
          target
        </span>
      </div>

      {entries.length > INITIAL_VISIBLE ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mx-3 mt-1 flex h-8 w-[calc(100%-1.5rem)] items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-2/50 text-[10px] font-bold text-muted transition-colors hover:bg-surface-2 hover:text-text"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3 w-3" /> Show fewer habits
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" /> Show all {entries.length} habits
            </>
          )}
        </button>
      ) : null}
    </div>
  );
}
