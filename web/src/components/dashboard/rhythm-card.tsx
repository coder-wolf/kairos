"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Timer, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { getRhythmBreakdown } from "@/app/actions/dashboard";
import { StackedBarTrendChart } from "@/components/charts";
import type { RhythmBreakdown } from "@/lib/rhythm-types";
import { cn, formatDuration } from "@/lib/utils";

function Delta({ current, previous, period }: { current: number; previous: number; period: string }) {
  if (previous <= 0) {
    return <span className="text-[10px] font-medium text-muted-2">A fresh start</span>;
  }
  const change = Math.round(((current - previous) / previous) * 100);
  if (change === 0) return <span className="text-[10px] font-medium text-muted-2">Same as last {period}</span>;
  return (
    <span className={cn("text-[10px] font-semibold", change > 0 ? "text-success" : "text-warning")}>
      {change > 0 ? "↑" : "↓"} {Math.abs(change)}% vs last {period}
    </span>
  );
}

function PeriodButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-border bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-text disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  );
}

export function RhythmCard({
  week,
  month,
}: {
  week: RhythmBreakdown;
  month: RhythmBreakdown;
}) {
  const [mode, setMode] = React.useState<"week" | "month">("week");
  const [periods, setPeriods] = React.useState({ week, month });
  const [pending, startTransition] = React.useTransition();

  const monthly = mode === "month";
  const current = periods[mode];
  const periodWord = monthly ? "month" : "week";

  const navigate = (delta: -1 | 1) => {
    const nextOffset = current.offset + delta;
    if (pending || nextOffset > 0) return;
    startTransition(async () => {
      try {
        const next = await getRhythmBreakdown(mode, nextOffset);
        setPeriods((prev) => ({ ...prev, [mode]: next }));
      } catch {
        toast.error(`Could not load that ${periodWord}. Try again.`);
      }
    });
  };

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold tracking-tight">Time tracked</h2>
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <PeriodButton label={`Previous ${periodWord}`} onClick={() => navigate(-1)} disabled={pending}>
              <ChevronLeft className="h-3.5 w-3.5" />
            </PeriodButton>
            <p className="min-w-[130px] text-[11px] text-muted">{current.label} · daily breakdown</p>
            <PeriodButton
              label={`Next ${periodWord}`}
              onClick={() => navigate(1)}
              disabled={pending || !current.canGoForward}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </PeriodButton>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex rounded-lg border border-border bg-surface p-0.5">
            {(
              [
                { value: "week", label: "Weekly" },
                { value: "month", label: "Monthly" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setMode(option.value)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  mode === option.value ? "bg-primary text-primary-contrast" : "text-muted hover:text-text",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="text-right">
            <p className="text-lg font-extrabold tracking-[-0.03em]">{formatDuration(current.total)}</p>
            <Delta
              current={current.total}
              previous={current.previousTotal}
              period={periodWord}
            />
          </div>
        </div>
      </div>
      <div className={cn("px-2 pb-3 pt-5 transition-opacity sm:px-4", pending && "opacity-50")}>
        {current.total > 0 ? (
          <>
            <StackedBarTrendChart data={current.points} series={current.series} height={220} />
            {current.series.length > 1 ? (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-2 pb-1 text-[10px] font-medium">
                {current.series.map((entry) => (
                  <span key={entry.id} className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: entry.color }} />
                    <span className="text-muted">{entry.name}</span>
                    <span className="tabular-nums text-muted-2">{formatDuration(entry.total ?? 0, { zero: "0m" })}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex h-[220px] flex-col items-center justify-center text-center">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-surface-2 text-muted">
              <Timer className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold">No time tracked in this {periodWord} yet</p>
            <p className="mt-1 max-w-xs text-xs text-muted">
              Start a timer or add time manually and this chart will fill itself in.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
