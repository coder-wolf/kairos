"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  ClockPlus,
  Flame,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Search,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { deleteGoal, setGoalStatus } from "@/app/actions/goals";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useQuickActions } from "@/components/quick-actions";
import { LiveTimer } from "@/components/timer/live-timer";
import { useTimer } from "@/components/timer/timer-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input, Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { GOAL_STATUS_META } from "@/lib/goals";
import { addMonthsToKey } from "@/lib/time";
import type { GoalSummary } from "@/lib/types";
import { cn, formatDuration, pluralize } from "@/lib/utils";

export type SpreadsheetDay = {
  key: string;
  day: number;
  weekday: number;
  isToday: boolean;
  isWeekend: boolean;
  isFuture: boolean;
};

export type HeatmapDay = {
  key: string;
  label: string;
  seconds: number;
  percent: number;
  level: 0 | 1 | 2 | 3 | 4;
  active: boolean;
  scheduled: boolean;
  isFuture: boolean;
  isToday: boolean;
};

export type GoalsSpreadsheetRow = {
  goal: GoalSummary;
  itemPath: string;
  progress: {
    actualSeconds: number;
    targetSeconds: number;
    percent: number;
    status: string;
    periodLabel: string;
  };
  streak?: { current: number; longest: number; consistency: number };
  cells: Record<string, { seconds: number; scheduled: boolean; active: boolean }>;
  expectedDailySeconds: number;
  monthSeconds: number;
  heatmap: HeatmapDay[];
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "DAILY", label: "Daily" },
  { key: "WEEKLY", label: "Weekly" },
  { key: "MONTHLY", label: "Monthly" },
  { key: "CUSTOM", label: "Custom" },
  { key: "paused", label: "Paused" },
] as const;

const TONE: Record<string, "neutral" | "success" | "warning" | "danger" | "info" | "accent" | "primary"> = {
  not_started: "neutral",
  in_progress: "info",
  on_track: "success",
  at_risk: "warning",
  completed: "success",
  exceeded: "accent",
  missed: "danger",
  paused: "neutral",
};

const STATUS_COLOR: Record<string, string> = {
  not_started: "var(--muted-2)",
  in_progress: "var(--info)",
  on_track: "var(--success)",
  at_risk: "var(--warning)",
  completed: "var(--success)",
  exceeded: "var(--accent)",
  missed: "var(--danger)",
  paused: "var(--muted-2)",
};

function periodName(period: string) {
  if (period === "DAILY") return "Daily";
  if (period === "WEEKLY") return "Weekly";
  if (period === "MONTHLY") return "Monthly";
  return "Custom";
}

function cellMinutes(seconds: number) {
  if (seconds <= 0) return "";
  const minutes = Math.round(seconds / 60);
  return minutes < 1 ? "<1" : String(minutes);
}

function cellTone(seconds: number, expected: number) {
  if (seconds <= 0) return { background: "var(--surface-2)", color: "var(--muted-2)" };
  const ratio = expected > 0 ? seconds / expected : 1;
  if (ratio >= 1) return { background: "color-mix(in srgb, var(--success) 22%, var(--surface))", color: "var(--success)" };
  if (ratio >= 0.5) return { background: "color-mix(in srgb, var(--warning) 20%, var(--surface))", color: "var(--warning)" };
  return { background: "color-mix(in srgb, var(--primary) 13%, var(--surface))", color: "var(--primary)" };
}

function heatCellStyle(day: HeatmapDay) {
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

type GoalAction = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
  destructive?: boolean;
  separatorBefore?: boolean;
};

export function GoalsWorkspace({
  rows,
  days,
  month,
  monthLabel,
  todayKey,
}: {
  rows: GoalsSpreadsheetRow[];
  days: SpreadsheetDay[];
  month: string;
  monthLabel: string;
  todayKey: string;
}) {
  const router = useRouter();
  const { start, timer } = useTimer();
  const { openEditGoal, openManualTime, openNewGoal } = useQuickActions();
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]["key"]>("all");
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<"name" | "priority" | "progress" | "streak">("priority");
  const [toDelete, setToDelete] = React.useState<GoalSummary | null>(null);
  const [pending, startTransition] = React.useTransition();

  const counts = React.useMemo(() => {
    const result: Record<string, number> = { all: rows.length };
    for (const row of rows) {
      result[row.goal.periodType] = (result[row.goal.periodType] ?? 0) + 1;
      if (row.goal.status === "PAUSED") result.paused = (result.paused ?? 0) + 1;
    }
    return result;
  }, [rows]);

  const filtered = React.useMemo(() => {
    let list = [...rows];
    if (filter === "paused") list = list.filter((row) => row.goal.status === "PAUSED");
    else if (filter !== "all") list = list.filter((row) => row.goal.periodType === filter);
    const needle = query.trim().toLowerCase();
    if (needle) {
      list = list.filter((row) =>
        `${row.goal.name} ${row.goal.itemName} ${row.itemPath}`.toLowerCase().includes(needle),
      );
    }
    const risk: Record<string, number> = {
      at_risk: 0,
      missed: 1,
      not_started: 2,
      in_progress: 3,
      on_track: 4,
      completed: 5,
      exceeded: 6,
      paused: 7,
    };
    list.sort((a, b) => {
      if (sort === "name") {
        return a.goal.name.localeCompare(b.goal.name, undefined, { sensitivity: "base" });
      }
      if (sort === "progress") return b.progress.percent - a.progress.percent;
      if (sort === "streak") return (b.streak?.current ?? 0) - (a.streak?.current ?? 0);
      return (risk[a.progress.status] ?? 99) - (risk[b.progress.status] ?? 99) || b.progress.percent - a.progress.percent;
    });
    return list;
  }, [rows, filter, query, sort]);

  const goMonth = (next: string) => {
    startTransition(() => router.push(`/goals?month=${next}`));
  };

  const actionsFor = (row: GoalsSpreadsheetRow): GoalAction[] => {
    const isPaused = row.goal.status === "PAUSED";
    return [
      { label: "Edit goal", icon: Pencil, onSelect: () => openEditGoal(row.goal.id) },
      { label: "Start timer", icon: Play, onSelect: () => start(row.goal.itemId) },
      { label: "Add time", icon: ClockPlus, onSelect: () => openManualTime({ itemId: row.goal.itemId }) },
      {
        label: isPaused ? "Resume goal" : "Pause goal",
        icon: isPaused ? RotateCcw : Pause,
        separatorBefore: true,
        onSelect: () => {
          startTransition(async () => {
            const result = await setGoalStatus(row.goal.id, isPaused ? "ACTIVE" : "PAUSED");
            if (!result.ok) toast.error(result.error);
            else {
              toast.success(isPaused ? "Goal resumed" : "Goal paused");
              router.refresh();
            }
          });
        },
      },
      {
        label: "Delete goal",
        icon: Trash2,
        destructive: true,
        separatorBefore: true,
        onSelect: () => setToDelete(row.goal),
      },
    ];
  };

  if (rows.length === 0) {
    return (
      <div className="card flex flex-col items-center px-6 py-16 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
          <Target className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-[18px] font-extrabold tracking-[-0.03em]">Start with one intention</h2>
        <p className="mt-1.5 max-w-sm text-[12px] leading-6 text-muted">
          Attach a time target to any project or habit. Your daily rhythm will build here as you track.
        </p>
        <Button className="mt-5 gap-1.5" size="sm" onClick={() => openNewGoal()}>
          <Target className="h-3.5 w-3.5" /> Create your first goal
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface/80 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {FILTERS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setFilter(option.key)}
              className={cn(
                "flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition-colors",
                filter === option.key
                  ? "bg-primary text-primary-contrast shadow-[0_1px_2px_rgba(20,20,40,0.12)]"
                  : "text-muted hover:bg-surface-2 hover:text-text",
              )}
            >
              {option.label}
              <span className={cn("text-[9px] tabular-nums", filter === option.key ? "text-primary-contrast/70" : "text-muted-2")}>
                {counts[option.key] ?? 0}
              </span>
            </button>
          ))}
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-2" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search goals…"
              className="h-8 w-full pl-8 text-[12px] sm:w-[170px]"
            />
          </div>
          <Select
            value={sort}
            onChange={(event) => setSort(event.target.value as typeof sort)}
            className="h-8 w-full py-0 text-[11px] sm:w-[156px]"
            aria-label="Sort goals"
          >
            <option value="priority">Needs attention</option>
            <option value="name">Name (A–Z)</option>
            <option value="progress">Highest progress</option>
            <option value="streak">Longest streak</option>
          </Select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <section className="card overflow-hidden" aria-label="Monthly rhythm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => goMonth(addMonthsToKey(month, -1))}
                className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-text"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex min-w-[154px] items-center justify-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-primary" />
                <span className="text-[12px] font-bold">{monthLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => goMonth(addMonthsToKey(month, 1))}
                className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-text"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              {month !== todayKey.slice(0, 7) ? (
                <Button variant="ghost" size="sm" className="ml-1 h-8" onClick={() => goMonth(todayKey.slice(0, 7))}>
                  This month
                </Button>
              ) : null}
              {pending ? (
                <span className="ml-1 h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              ) : null}
              <div className="ml-1 flex items-baseline gap-2">
                <span className="text-[13px] font-extrabold tracking-[-0.02em]">Monthly rhythm</span>
                <span className="hidden text-[10px] text-muted-2 sm:inline">minutes per day</span>
              </div>
            </div>

            <div className="hidden flex-wrap items-center gap-3 text-[9px] font-medium text-muted-2 sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-surface-2" /> no time
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-[3px]"
                  style={{ background: "color-mix(in srgb, var(--primary) 13%, var(--surface))" }}
                />
                below pace
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-[3px]"
                  style={{ background: "color-mix(in srgb, var(--warning) 20%, var(--surface))" }}
                />
                half pace
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-[3px]"
                  style={{ background: "color-mix(in srgb, var(--success) 22%, var(--surface))" }}
                />
                pace met
              </span>
            </div>
          </div>

          <div className="scroll-thin overflow-x-auto px-3 pb-2 pt-1">
            <table className="w-full border-separate border-spacing-x-1 border-spacing-y-1.5 text-[11px]">
              <thead>
                <tr>
                  <th className="sticky left-0 z-20 min-w-[148px] bg-surface px-2 pb-1 text-left text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2 sm:min-w-[200px]">
                    Goal
                  </th>
                  {days.map((day) => {
                    const letter = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "narrow" }).format(
                      new Date(`${day.key}T12:00:00Z`),
                    );
                    return (
                      <th
                        key={day.key}
                        className={cn("min-w-[30px] px-0.5 text-center sm:min-w-[34px]", day.isFuture && "opacity-45")}
                        title={day.key}
                      >
                        <span className={cn("block text-[8px] font-bold uppercase tracking-wide", day.isWeekend ? "text-muted-2/60" : "text-muted-2")}>
                          {letter}
                        </span>
                        <span
                          className={cn(
                            "mx-auto mt-0.5 grid h-5 w-5 place-items-center rounded-full text-[9px] font-bold sm:h-6 sm:w-6 sm:text-[10px]",
                            day.isToday ? "bg-primary text-primary-contrast" : "text-muted",
                          )}
                        >
                          {day.day}
                        </span>
                      </th>
                    );
                  })}
                  <th className="min-w-[64px] pl-3 pr-2 text-right text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2 sm:min-w-[72px]">
                    Month
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const isPaused = row.goal.status === "PAUSED";
                  return (
                    <tr key={row.goal.id} className="group">
                      <td
                        className={cn(
                          "sticky left-0 z-10 rounded-xl bg-surface px-2 py-2 group-hover:bg-surface-2/70",
                          isPaused && "opacity-65",
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ background: row.goal.color ?? "var(--primary)" }}
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/goals/${row.goal.id}`}
                              className="block truncate text-[12px] font-bold tracking-[-0.01em] hover:text-primary"
                            >
                              {row.goal.name}
                            </Link>
                            <p className="truncate text-[9px] text-muted-2">{row.goal.itemName}</p>
                          </div>
                        </div>
                      </td>
                      {days.map((day) => {
                        const cell = row.cells[day.key];
                        const active = cell?.active ?? false;
                        const scheduled = cell?.scheduled ?? true;
                        const seconds = cell?.seconds ?? 0;
                        const tone = cellTone(seconds, row.expectedDailySeconds);
                        return (
                          <td key={day.key} className="p-0 text-center align-middle">
                            <div
                              title={active ? `${day.key} · ${formatDuration(seconds)}` : `${day.key} · no time`}
                              className={cn(
                                "mx-auto flex h-7 w-7 items-center justify-center rounded-[9px] text-[9px] font-bold tabular-nums transition-colors sm:h-8 sm:w-8 sm:rounded-[10px] sm:text-[10px]",
                                day.isFuture && "opacity-35",
                                day.isToday && "ring-2 ring-primary/45 ring-offset-1 ring-offset-surface",
                              )}
                              style={{
                                background: active ? tone.background : scheduled && !day.isFuture ? "var(--surface-2)" : "transparent",
                                color: active ? tone.color : "var(--muted-2)",
                                border: !scheduled && !active ? "1px dashed color-mix(in srgb, var(--border) 80%, transparent)" : undefined,
                              }}
                            >
                              {active && seconds > 0 ? cellMinutes(seconds) : ""}
                            </div>
                          </td>
                        );
                      })}
                      <td className="whitespace-nowrap pl-3 pr-2 text-right text-[11px] font-bold tabular-nums group-hover:text-text">
                        {formatDuration(row.monthSeconds)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 text-[10px] text-muted">
            <span>
              {filtered.length} {pluralize(filtered.length, "goal")} · days show tracked minutes · pace is the daily share of
              each target
            </span>
            <span className="hidden text-muted-2 sm:inline">Scroll sideways to see the whole month</span>
          </div>
        </section>
      ) : null}

      <section aria-label="Goals overview">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-2">Current focus</p>
            <h2 className="mt-0.5 text-[20px] font-extrabold tracking-[-0.035em]">Your goals</h2>
          </div>
          <span className="pb-0.5 text-[11px] font-medium text-muted">
            {filtered.length} of {rows.length} {pluralize(rows.length, "goal")}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-12 text-center">
            <Target className="h-5 w-5 text-muted-2" />
            <p className="mt-2 text-sm font-semibold">No goals match this view</p>
            <p className="mt-1 max-w-sm text-xs text-muted">Try another filter, month, or search term.</p>
            <Button
              className="mt-4"
              size="sm"
              variant="outline"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filtered.map((row) => {
              const meta = GOAL_STATUS_META[row.progress.status as keyof typeof GOAL_STATUS_META] ?? GOAL_STATUS_META.in_progress;
              const isPaused = row.goal.status === "PAUSED";
              const color = STATUS_COLOR[row.progress.status] ?? "var(--primary)";
              const remaining = Math.max(0, row.progress.targetSeconds - row.progress.actualSeconds);
              const over = Math.max(0, row.progress.actualSeconds - row.progress.targetSeconds);
              const activeDays = Object.values(row.cells).filter((cell) => cell.seconds > 0).length;
              const actions = actionsFor(row);

              return (
                <ContextMenu key={row.goal.id}>
                  <ContextMenuTrigger asChild>
                    <article
                      className={cn(
                        "group relative flex flex-col rounded-2xl border border-border bg-surface p-4 transition-all hover:border-border-strong/80 hover:shadow-[var(--shadow-card)] sm:p-5",
                        isPaused && "opacity-75",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                          style={{
                            background: `${row.goal.color ?? "#6366f1"}14`,
                            color: row.goal.color ?? "#6366f1",
                          }}
                        >
                          <Target className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/goals/${row.goal.id}`}
                              className="truncate text-[15px] font-bold tracking-[-0.02em] hover:text-primary"
                            >
                              {row.goal.name}
                            </Link>
                            <Badge tone={TONE[row.progress.status] ?? "neutral"}>{meta.label}</Badge>
                            {isPaused ? <Badge tone="neutral">Paused</Badge> : null}
                          </div>
                          <p className="mt-1 truncate text-[11px] text-muted">{row.itemPath || row.goal.itemName}</p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-2 transition-colors hover:bg-surface-2 hover:text-text"
                              aria-label="Goal options"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {actions.map((action) => (
                              <React.Fragment key={action.label}>
                                {action.separatorBefore ? <DropdownMenuSeparator /> : null}
                                <DropdownMenuItem destructive={action.destructive} onSelect={action.onSelect}>
                                  <action.icon className="h-4 w-4" /> {action.label}
                                </DropdownMenuItem>
                              </React.Fragment>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">Progress</p>
                            <p className="mt-1 text-[28px] font-extrabold leading-none tracking-[-0.05em]">
                              {Math.round(row.progress.percent)}
                              <span className="ml-0.5 text-[14px] font-bold text-muted-2">%</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[12px] font-semibold tabular-nums">
                              {formatDuration(row.progress.actualSeconds)}
                              <span className="font-medium text-muted-2"> / {formatDuration(row.progress.targetSeconds)}</span>
                            </p>
                            <p className="mt-1 text-[10px] font-medium text-muted-2">
                              {remaining > 0 ? `${formatDuration(remaining)} to go` : `${formatDuration(over)} over target`}
                            </p>
                          </div>
                        </div>
                        <Progress value={row.progress.percent} color={color} height={8} className="mt-3" />
                      </div>

                      <div className="mt-3 rounded-xl border border-border/70 bg-surface-2/30 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2">
                            Last 24 weeks
                          </p>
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
                        </div>
                        <div className="mt-2 w-max">
                          <div className="grid grid-flow-col grid-rows-7 gap-[2px] sm:gap-[3px]">
                            {row.heatmap.map((day) => (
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
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-surface-2/60 p-2.5 sm:gap-2 sm:p-3">
                        <div className="min-w-0">
                          <p className="text-[8px] font-bold uppercase tracking-[0.08em] text-muted-2 sm:text-[9px] sm:tracking-[0.1em]">Period</p>
                          <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold sm:text-[11px]">
                            <CalendarRange className="hidden h-3 w-3 text-muted-2 sm:block" /> {periodName(row.goal.periodType)}
                          </p>
                          <p className="mt-0.5 truncate text-[8px] text-muted-2 sm:text-[9px]" title={row.progress.periodLabel}>
                            {row.progress.periodLabel}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[8px] font-bold uppercase tracking-[0.08em] text-muted-2 sm:text-[9px] sm:tracking-[0.1em]">Streak</p>
                          <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold sm:text-[11px]">
                            <Flame className={cn("h-3 w-3", row.streak ? "text-warning" : "text-muted-2")} />
                            {row.streak ? row.streak.current : "—"}
                          </p>
                          <p className="mt-0.5 truncate text-[8px] text-muted-2 sm:text-[9px]">
                            {row.streak ? `best ${row.streak.longest}` : "not a habit"}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[8px] font-bold uppercase tracking-[0.08em] text-muted-2 sm:text-[9px] sm:tracking-[0.1em]">This month</p>
                          <p className="mt-1 text-[10px] font-semibold tabular-nums sm:text-[11px]">{formatDuration(row.monthSeconds)}</p>
                          <p className="mt-0.5 truncate text-[8px] text-muted-2 sm:text-[9px]">
                            {activeDays} active {pluralize(activeDays, "day")}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        {timer?.itemId === row.goal.itemId ? (
                          <LiveTimer itemId={row.goal.itemId} name={row.goal.name} variant="compact" />
                        ) : (
                          <Button
                            variant="soft"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => start(row.goal.itemId)}
                            disabled={isPaused}
                          >
                            <Play className="h-3.5 w-3.5" /> Start timer
                          </Button>
                        )}
                        <Link
                          href={`/goals/${row.goal.id}`}
                          className="ml-auto inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[12px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
                        >
                          View details <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <ContextMenuLabel>{row.goal.name}</ContextMenuLabel>
                    {actions.map((action) => (
                      <React.Fragment key={action.label}>
                        {action.separatorBefore ? <ContextMenuSeparator /> : null}
                        <ContextMenuItem destructive={action.destructive} onSelect={action.onSelect}>
                          <action.icon className="h-4 w-4" /> {action.label}
                        </ContextMenuItem>
                      </React.Fragment>
                    ))}
                  </ContextMenuContent>
                </ContextMenu>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete this goal?"
        description="The goal disappears, but every tracked session stays in your history. You can always create a new target later."
        confirmLabel="Delete goal"
        destructive
        onConfirm={async () => {
          if (!toDelete) return { ok: false, error: "Nothing selected." };
          const result = await deleteGoal(toDelete.id);
          if (result.ok) {
            toast.success("Goal deleted");
            setToDelete(null);
            router.refresh();
          }
          return result.ok ? { ok: true } : { ok: false, error: result.error };
        }}
      />
    </>
  );
}
