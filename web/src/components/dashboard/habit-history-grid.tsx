"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Flame } from "lucide-react";
import type { Goal, Item } from "@prisma/client";
import type { HabitHeatmapDay, StreakSummary } from "@/lib/goals";
import { pluralize } from "@/lib/utils";
import { useStoredState } from "@/components/dashboard/use-stored-state";
import { HabitHeatmap, HabitHeatmapLegend } from "@/components/goals/habit-heatmap";

type HabitEntry = {
  goal: Goal & { item: Item };
  streak: StreakSummary;
  heatmap: HabitHeatmapDay[];
};

const INITIAL_VISIBLE = 5;

export function HabitHistoryGrid({ entries }: { entries: HabitEntry[] }) {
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
    <div className="p-3 pt-2">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-2">
          Recent daily history · last 24 weeks
        </span>
        <HabitHeatmapLegend />
      </div>
      <div className="space-y-3">
        {visible.map(({ goal, streak, heatmap }) => (
          <div key={goal.id} className="group">
            <div className="flex items-center justify-between gap-2">
              <Link
                href={`/goals/${goal.id}`}
                className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold hover:text-primary"
              >
                <span className="truncate">{goal.name}</span>
                <span className="shrink-0 text-[9px] font-medium text-muted-2">
                  {Math.round(streak.consistency * 100)}%
                </span>
              </Link>
              <span className="flex shrink-0 items-center gap-1 text-[10px] font-bold text-warning">
                <Flame className="h-2.5 w-2.5" />
                {streak.current}
                <span className="text-[8px] font-medium uppercase tracking-wide text-muted-2">
                  {pluralize(streak.current, goal.periodType === "DAILY" ? "day" : "week")}
                </span>
              </span>
            </div>
            <div className="mt-2">
              <HabitHeatmap days={heatmap} />
            </div>
            <div className="mt-1 flex items-center justify-between gap-2 px-0.5 text-[8px] font-medium text-muted-2">
              <span className="shrink-0">24 weeks ago</span>
              <span className="truncate text-center text-muted">
                {streak.completed} complete · {streak.longest} best
              </span>
              <span className="shrink-0">Today</span>
            </div>
          </div>
        ))}
      </div>

      {entries.length > INITIAL_VISIBLE ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-2/50 text-[10px] font-bold text-muted transition-colors hover:bg-surface-2 hover:text-text"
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
