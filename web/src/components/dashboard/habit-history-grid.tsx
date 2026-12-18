"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Goal, Item } from "@prisma/client";
import type { StreakSummary } from "@/lib/goals";
import { pluralize } from "@/lib/utils";
import { useStoredState } from "@/components/dashboard/use-stored-state";
import {
  MonthlyRhythmGrid,
  MonthlyRhythmLegend,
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
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2 px-4">
        <div className="flex items-baseline gap-2">
          <span className="text-[11px] font-extrabold tracking-[-0.01em]">Monthly rhythm</span>
          <span className="text-[10px] font-medium text-muted-2">{monthLabel}</span>
        </div>
        <MonthlyRhythmLegend className="hidden xl:flex" />
      </div>

      <MonthlyRhythmGrid
        compact
        days={days}
        rows={visible.map(({ goal, cells, expectedDailySeconds, monthSeconds }) => ({
          id: goal.id,
          name: goal.name,
          subtitle: goal.item?.name ?? "",
          href: `/goals/${goal.id}`,
          color: goal.item?.color ?? null,
          cells,
          expectedDailySeconds,
          monthSeconds,
          paused: goal.status === "PAUSED",
        }))}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-1 pt-1 text-[9px] text-muted-2">
        <span>
          {entries.length} {pluralize(entries.length, "habit")} · days show tracked minutes · pace is the daily share of
          each target
        </span>
      </div>

      {entries.length > INITIAL_VISIBLE ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mx-4 mt-1 flex h-8 w-[calc(100%-2rem)] items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-2/50 text-[10px] font-bold text-muted transition-colors hover:bg-surface-2 hover:text-text"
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
