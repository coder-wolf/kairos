"use client";

import * as React from "react";
import Link from "next/link";
import { cn, formatDuration } from "@/lib/utils";

export type MonthlyRhythmDay = {
  key: string;
  day: number;
  weekday: number;
  isToday: boolean;
  isWeekend: boolean;
  isFuture: boolean;
};

export type MonthlyRhythmRow = {
  id: string;
  name: string;
  subtitle: string;
  href: string;
  color?: string | null;
  cells: Record<string, { seconds: number; scheduled: boolean; active: boolean }>;
  expectedDailySeconds: number;
  monthSeconds: number;
  paused?: boolean;
};

function cellMinutes(seconds: number) {
  if (seconds <= 0) return "";
  const minutes = Math.round(seconds / 60);
  return minutes < 1 ? "<1" : String(minutes);
}

export function monthlyCellTone(seconds: number, expected: number) {
  if (seconds <= 0) {
    return { background: "var(--surface-2)", color: "var(--muted-2)", boxShadow: undefined };
  }
  const ratio = expected > 0 ? seconds / expected : 1;
  if (ratio >= 1) {
    return {
      background:
        "linear-gradient(145deg, color-mix(in srgb, var(--success) 60%, var(--surface)) 0%, color-mix(in srgb, var(--success) 40%, var(--surface)) 100%)",
      color: "var(--text)",
      boxShadow:
        "inset 0 0 0 1px color-mix(in srgb, var(--success) 68%, transparent), 0 1px 2px color-mix(in srgb, var(--success) 22%, transparent)",
    };
  }
  if (ratio >= 0.5) {
    return {
      background:
        "linear-gradient(145deg, color-mix(in srgb, var(--warning) 58%, var(--surface)) 0%, color-mix(in srgb, var(--warning) 38%, var(--surface)) 100%)",
      color: "var(--text)",
      boxShadow:
        "inset 0 0 0 1px color-mix(in srgb, var(--warning) 68%, transparent), 0 1px 2px color-mix(in srgb, var(--warning) 22%, transparent)",
    };
  }
  return {
    background:
      "linear-gradient(145deg, color-mix(in srgb, var(--primary) 50%, var(--surface)) 0%, color-mix(in srgb, var(--primary) 32%, var(--surface)) 100%)",
    color: "var(--text)",
    boxShadow:
      "inset 0 0 0 1px color-mix(in srgb, var(--primary) 64%, transparent), 0 1px 2px color-mix(in srgb, var(--primary) 20%, transparent)",
  };
}

function cellTone(seconds: number, expected: number) {
  return monthlyCellTone(seconds, expected);
}

export function MonthlyRhythmLegend({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3 text-[9px] font-medium text-muted-2", className)}>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-[3px] bg-surface-2" /> no time
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-2.5 w-2.5 rounded-[3px]"
          style={{
            background:
              "linear-gradient(145deg, color-mix(in srgb, var(--primary) 50%, var(--surface)), color-mix(in srgb, var(--primary) 32%, var(--surface)))",
            boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--primary) 64%, transparent)",
          }}
        />
        below pace
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-2.5 w-2.5 rounded-[3px]"
          style={{
            background:
              "linear-gradient(145deg, color-mix(in srgb, var(--warning) 58%, var(--surface)), color-mix(in srgb, var(--warning) 38%, var(--surface)))",
            boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--warning) 68%, transparent)",
          }}
        />
        half pace
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-2.5 w-2.5 rounded-[3px]"
          style={{
            background:
              "linear-gradient(145deg, color-mix(in srgb, var(--success) 60%, var(--surface)), color-mix(in srgb, var(--success) 40%, var(--surface)))",
            boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--success) 68%, transparent)",
          }}
        />
        pace met
      </span>
    </div>
  );
}

export function MonthlyRhythmGrid({
  rows,
  days,
  compact = false,
}: {
  rows: MonthlyRhythmRow[];
  days: MonthlyRhythmDay[];
  compact?: boolean;
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!compact) return;
    const scroller = scrollRef.current;
    if (!scroller) return;
    const dayHeaders = Array.from(scroller.querySelectorAll<HTMLElement>("thead th[data-day]"));
    const todayIndex = dayHeaders.findIndex((header) => header.dataset.today === "true");
    if (todayIndex < 0) return;
    const goalHeader = scroller.querySelector<HTMLElement>("thead th");
    const stickyWidth = goalHeader?.getBoundingClientRect().width ?? 132;
    const firstVisibleIndex = Math.max(0, todayIndex - 5);
    const targetHeader = dayHeaders[firstVisibleIndex];
    const scrollerRect = scroller.getBoundingClientRect();
    const colLeft = targetHeader.getBoundingClientRect().left - scrollerRect.left + scroller.scrollLeft;
    scroller.scrollLeft = Math.max(0, colLeft - stickyWidth);
  }, [compact, days]);

  return (
    <div ref={scrollRef} className={cn("scroll-thin overflow-x-auto px-3 pb-2 pt-1", compact && "px-0 sm:px-4")}>
      <table
        className={cn(
          "w-full border-separate border-spacing-x-1 border-spacing-y-1.5 text-[11px]",
          compact && "min-w-[820px] table-fixed border-spacing-x-0.5 xl:min-w-0",
        )}
      >
        <thead>
          <tr>
            <th
              className={cn(
                "sticky left-0 z-20 min-w-[148px] bg-surface px-2 pb-1 text-left text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2 sm:min-w-[200px]",
                compact && "w-[132px] min-w-[132px] max-w-[132px] sm:w-[180px] sm:min-w-[180px] sm:max-w-[180px]",
              )}
            >
              Goal
            </th>
            {days.map((day) => {
              const letter = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "narrow" }).format(
                new Date(`${day.key}T12:00:00Z`),
              );
              return (
                <th
                  key={day.key}
                  data-day={day.key}
                  data-today={day.isToday ? "true" : undefined}
                  className={cn(
                    "min-w-[30px] px-0.5 text-center sm:min-w-[34px]",
                    compact && "min-w-0 px-0",
                    day.isFuture && "opacity-45",
                  )}
                  title={day.key}
                >
                  <span
                    className={cn(
                      "block text-[8px] font-bold uppercase tracking-wide",
                      day.isWeekend ? "text-muted-2/60" : "text-muted-2",
                    )}
                  >
                    {letter}
                  </span>
                  <span
                    className={cn(
                      "mx-auto mt-0.5 grid h-5 w-5 place-items-center rounded-full text-[9px] font-bold sm:h-6 sm:w-6 sm:text-[10px]",
                      day.isToday ? "bg-primary text-primary-contrast" : "text-muted",
                      compact && "h-4 w-4 text-[8px] sm:h-5 sm:w-5 sm:text-[9px]",
                    )}
                  >
                    {day.day}
                  </span>
                </th>
              );
            })}
            <th
              className={cn(
                "min-w-[64px] pl-3 pr-2 text-right text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2 sm:min-w-[72px]",
                compact &&
                  "hidden w-[64px] min-w-[64px] max-w-[64px] pl-2 pr-1 sm:table-cell sm:w-[64px] sm:min-w-[64px] sm:max-w-[64px]",
              )}
            >
              Month
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="group">
              <td
                className={cn(
                  "sticky left-0 z-10 rounded-xl bg-surface px-2 py-2 group-hover:bg-surface-2/70",
                  row.paused && "opacity-65",
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: row.color ?? "var(--primary)" }}
                  />
                  <div className="min-w-0">
                    <Link
                      href={row.href}
                      className="block truncate text-[12px] font-bold tracking-[-0.01em] hover:text-primary"
                    >
                      {row.name}
                    </Link>
                    <p className="truncate text-[9px] text-muted-2">{row.subtitle}</p>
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
                        "mx-auto flex items-center justify-center font-bold tabular-nums transition-colors",
                        compact
                          ? "aspect-square w-full max-w-[30px] rounded-[7px] text-[8px] sm:rounded-[8px] sm:text-[9px]"
                          : "h-7 w-7 rounded-[9px] text-[9px] sm:h-8 sm:w-8 sm:rounded-[10px] sm:text-[10px]",
                        day.isFuture && "opacity-35",
                        day.isToday && "ring-2 ring-primary/45 ring-offset-1 ring-offset-surface",
                      )}
                      style={{
                        background: active
                          ? tone.background
                          : scheduled && !day.isFuture
                            ? "var(--surface-2)"
                            : "transparent",
                        color: active ? tone.color : "var(--muted-2)",
                        boxShadow: active ? tone.boxShadow : undefined,
                        border:
                          !scheduled && !active
                            ? "1px dashed color-mix(in srgb, var(--border) 80%, transparent)"
                            : undefined,
                      }}
                    >
                      {active && seconds > 0 ? cellMinutes(seconds) : ""}
                    </div>
                  </td>
                );
              })}
              <td
                className={cn(
                  "whitespace-nowrap pl-3 pr-2 text-right text-[11px] font-bold tabular-nums group-hover:text-text",
                  compact && "hidden pl-2 pr-1 text-[10px] sm:table-cell",
                )}
              >
                {formatDuration(row.monthSeconds)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
