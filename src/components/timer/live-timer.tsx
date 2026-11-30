"use client";

import * as React from "react";
import { Square } from "lucide-react";
import { useTimer } from "@/components/timer/timer-provider";
import { cn, formatClock } from "@/lib/utils";

type LiveTimerVariant = "pill" | "compact" | "row" | "tiny" | "button";

const layout: Record<LiveTimerVariant, string> = {
  pill: "inline-flex h-7 shrink-0 items-center gap-1 rounded-full border px-1.5 text-[10px] font-bold",
  compact: "inline-flex h-7 shrink-0 items-center gap-1 rounded-full border px-1 text-[9px] font-bold",
  row: "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-1.5 text-[10px] font-bold",
  tiny: "inline-flex h-6 shrink-0 items-center gap-0.5 rounded-md border px-1 text-[8px] font-bold",
  button:
    "inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-2 text-sm font-semibold transition-colors",
};

const stopSize: Record<LiveTimerVariant, string> = {
  pill: "h-4 w-4",
  compact: "h-4 w-4",
  row: "h-5 w-5",
  tiny: "h-3.5 w-3.5",
  button: "h-6 w-6",
};

/**
 * The live replacement for a project's "start timer" control. Renders nothing
 * unless this item is the one currently attached to the running timer.
 */
export function LiveTimer({
  itemId,
  name,
  variant = "pill",
  showLabel = false,
  className,
}: {
  itemId: string;
  name?: string;
  variant?: LiveTimerVariant;
  showLabel?: boolean;
  className?: string;
}) {
  const { timer, elapsed, pending, openWindow, stop } = useTimer();
  if (!timer || timer.itemId !== itemId) return null;

  const paused = timer.status === "PAUSED";
  const label = name ?? timer.itemName ?? "this project";

  return (
    <span
      className={cn(
        layout[variant],
        paused
          ? "border-warning/30 bg-warning-soft text-warning"
          : "border-success/25 bg-success-soft text-success",
        "transition-colors",
        className,
      )}
    >
      <button
        type="button"
        onClick={openWindow}
        title={`${paused ? "Paused" : "Tracking"} ${label} — open the timer`}
        aria-label={`${paused ? "Paused" : "Tracking"} ${label}. Open timer.`}
        className="inline-flex min-w-0 items-center gap-1 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <span
          className={cn(
            "h-1.5 w-1.5 shrink-0 rounded-full",
            paused ? "bg-warning" : "animate-pulse-soft bg-success",
          )}
        />
        {showLabel ? <span>{paused ? "Paused" : "Tracking"}</span> : null}
        <span suppressHydrationWarning className="font-mono tabular-nums">
          {formatClock(elapsed)}
        </span>
      </button>
      <button
        type="button"
        onClick={() => stop()}
        disabled={pending}
        aria-label={`Stop timer for ${label}`}
        title="Stop timer"
        className={cn(
          "grid shrink-0 place-items-center rounded-full text-danger/80 transition-colors hover:bg-danger/15 hover:text-danger disabled:opacity-50",
          stopSize[variant],
          variant === "button" ? "ml-1" : "",
        )}
      >
        <Square className={cn("fill-current", variant === "tiny" ? "h-2 w-2" : "h-2.5 w-2.5")} />
      </button>
    </span>
  );
}
