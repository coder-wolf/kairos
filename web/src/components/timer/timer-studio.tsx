"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Flame, Pause, Pencil, Play, SkipForward, Square, Timer as TimerIcon } from "lucide-react";
import { ProGate } from "@/components/billing/pro-gate";
import { phaseColor, phaseLabel, usePomodoro } from "@/components/pomodoro/pomodoro-provider";
import { PomodoroSettingsPanel } from "@/components/pomodoro/pomodoro-settings";
import { useTimer } from "@/components/timer/timer-provider";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/input";
import { flattenItemOptions } from "@/lib/item-options";
import type { ItemOption } from "@/lib/types";
import { cn, formatClock, formatDuration } from "@/lib/utils";
import {
  calculateBillableAmount,
  formatHourlyRate,
  formatMoney,
  resolveItemBilling,
} from "@/lib/billing-rates";

type Mode = "timer" | "pomodoro";
type StatusTone = "success" | "warning" | "muted";

function mmss(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function StatusPill({ label, tone }: { label: string; tone: StatusTone }) {
  return (
    <span
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-full border px-3 text-[10px] font-bold uppercase tracking-[0.14em]",
        tone === "success"
          ? "border-success/25 bg-success-soft text-success"
          : tone === "warning"
            ? "border-warning/25 bg-warning-soft text-warning"
            : "border-border bg-surface-2/70 text-muted-2",
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          tone === "success" ? "animate-pulse-soft bg-success" : tone === "warning" ? "bg-warning" : "bg-muted-2",
        )}
      />
      {label}
    </span>
  );
}

function ProjectSelect({
  items,
  value,
  onChange,
  label = "Project",
  className,
}: {
  items: ItemOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}) {
  const options = flattenItemOptions(items);
  return (
    <div className={cn("w-full", className)}>
      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">{label}</p>
      <div className="relative">
        <Select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 rounded-xl border-border-strong/70 bg-surface-2/60 pr-10 text-[12.5px] font-semibold"
        >
          <option value="">No project</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {"— ".repeat(option.depth)}
              {option.label}
            </option>
          ))}
        </Select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2"
        />
      </div>
    </div>
  );
}

function SessionFields({
  items,
  projectId,
  onProjectChange,
  projectLabel = "Project",
  details,
  onDetailsChange,
  onDetailsBlur,
  detailsPlaceholder,
}: {
  items: ItemOption[];
  projectId: string;
  onProjectChange: (value: string) => void;
  projectLabel?: string;
  details: string;
  onDetailsChange: (value: string) => void;
  onDetailsBlur?: () => void;
  detailsPlaceholder: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)] sm:items-start">
      <ProjectSelect
        items={items}
        value={projectId}
        onChange={onProjectChange}
        label={projectLabel}
      />
      <div>
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">Details</p>
        <Textarea
          value={details}
          onChange={(event) => onDetailsChange(event.target.value)}
          onBlur={onDetailsBlur}
          placeholder={detailsPlaceholder}
          maxLength={280}
          className="min-h-[74px] resize-none rounded-xl border-border-strong/70 bg-surface-2/60 text-[12.5px]"
        />
      </div>
    </div>
  );
}

function TimerContent({
  items,
  defaultHourlyRateCents,
}: {
  items: ItemOption[];
  defaultHourlyRateCents: number | null;
}) {
  const {
    timer,
    elapsed,
    pending,
    pause,
    resume,
    stop,
    start,
    changeItem,
    setDescription,
    setBillable,
    currency,
  } = useTimer();
  const [selectedId, setSelectedId] = React.useState("");
  const [details, setDetails] = React.useState("");
  const [pendingBillable, setPendingBillable] = React.useState<boolean | null>(null);
  const active = Boolean(timer);
  const color = timer?.itemColor ?? "var(--primary)";
  const projectId = active ? (timer?.isUnassigned ? "" : timer?.itemId ?? "") : selectedId;
  const previewBilling = resolveItemBilling(items, selectedId || null, {
    currency,
    defaultHourlyRateCents,
  });
  const currentBillable = active ? Boolean(timer?.billable) : (pendingBillable ?? previewBilling.billable);
  const currentRateCents = active ? (timer?.hourlyRateCents ?? null) : previewBilling.hourlyRateCents;
  const liveAmountCents = active
    ? calculateBillableAmount(elapsed, currentRateCents, currentBillable)
    : 0;

  /* eslint-disable react-hooks/set-state-in-effect -- following the active timer */
  React.useEffect(() => {
    if (timer) setDetails(timer.description ?? "");
  }, [timer]);

  React.useEffect(() => {
    if (active) setPendingBillable(null);
  }, [active]);
  /* eslint-enable react-hooks/set-state-in-effect */

  React.useEffect(() => {
    if (!timer || details === (timer.description ?? "")) return;
    const id = window.setTimeout(() => setDescription(details.trim()), 700);
    return () => window.clearTimeout(id);
  }, [details, timer, setDescription]);

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusPill
          label={active ? (timer?.status === "RUNNING" ? "Live" : "Paused") : "Ready"}
          tone={active ? (timer?.status === "RUNNING" ? "success" : "warning") : "muted"}
        />
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-2">
          {active ? (timer?.status === "RUNNING" ? "Recording focus" : "Paused session") : "One clock at a time"}
        </span>
      </div>

      <div className="relative flex flex-col items-center py-3 text-center md:py-5">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: `color-mix(in srgb, ${color} 14%, transparent)` }}
        />
        <p
          className="relative text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ color: active ? color : "var(--muted-2)" }}
        >
          {active ? (timer?.isUnassigned ? "No project" : timer?.itemName ?? "Timer") : "Ready to start"}
        </p>
        <p suppressHydrationWarning className="timer-clock relative mt-3 text-text">
          {formatClock(elapsed)}
        </p>
        <p suppressHydrationWarning className="relative mt-3 text-[11px] font-medium text-muted-2">
          {elapsed > 3600 ? "60+ minutes" : `${Math.min(60, Math.floor(elapsed / 60))} of 60 min`}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">
          <span>60-minute cycle</span>
          <span suppressHydrationWarning className="font-mono tabular-nums">
            {String(Math.floor((elapsed % 3600) / 60)).padStart(2, "0")} / 60 min
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${Math.min(100, (elapsed % 3600) / 36)}%`,
              background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 56%, white))`,
            }}
          />
        </div>
      </div>

      <SessionFields
        items={items}
        projectId={projectId}
        onProjectChange={(value) => {
          if (active) {
            changeItem(value || null);
          } else {
            setSelectedId(value);
            setPendingBillable(null);
          }
        }}
        details={details}
        onDetailsChange={setDetails}
        onDetailsBlur={() => {
          if (timer && details !== (timer.description ?? "")) setDescription(details.trim());
        }}
        detailsPlaceholder="What are you working on?"
      />

      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-2/50 px-4 py-3">
        <div className="min-w-0">
          <p className="text-[12px] font-bold">
            Billing{" "}
            <span className={cn("ml-1 text-[10px] font-semibold", currentBillable ? "text-success" : "text-muted")}>
              {currentBillable ? "Billable" : "Non-billable"}
            </span>
          </p>
          <p className="mt-0.5 truncate text-[10.5px] text-muted">
            {formatHourlyRate(currentRateCents, currency)}
            {active && currentBillable ? ` · ${formatMoney(liveAmountCents, currency)} so far` : ""}
            {!active ? (pendingBillable !== null ? " · custom for next timer" : " · from project") : ""}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={currentBillable}
          aria-label={active ? "Toggle billable for this timer" : "Toggle billable for the next timer"}
          disabled={active && pending}
          onClick={() => {
            if (active) setBillable(!currentBillable);
            else setPendingBillable(!currentBillable);
          }}
          className={cn(
            "relative h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-60",
            currentBillable ? "border-primary bg-primary/30" : "border-border bg-surface-2",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all",
              currentBillable ? "left-[22px] bg-primary" : "left-0.5 bg-muted",
            )}
          />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {!active ? (
          <Button
            size="lg"
            className="flex-1 gap-2"
            onClick={() => start(selectedId || null, details.trim() || undefined, currentBillable)}
            loading={pending}
          >
            <Play className="h-4 w-4 fill-current" /> Start timer
          </Button>
        ) : (
          <>
            <Button
              size="lg"
              className="flex-1 gap-2"
              onClick={timer?.status === "RUNNING" ? pause : resume}
              disabled={pending}
            >
              {timer?.status === "RUNNING" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
              {timer?.status === "RUNNING" ? "Pause" : "Resume"}
            </Button>
            <Button size="lg" variant="danger" className="gap-2" onClick={stop} disabled={pending}>
              <Square className="h-3.5 w-3.5" /> Stop
            </Button>
          </>
        )}
        <Link prefetch={false}
          href="/workspace"
          className="hidden h-12 items-center gap-1 rounded-xl px-3 text-[12px] font-bold text-muted transition-colors hover:bg-surface-2 hover:text-text sm:inline-flex"
        >
          Projects <span aria-hidden>↗</span>
        </Link>
      </div>
    </div>
  );
}

function PomodoroContent({ items }: { items: ItemOption[] }) {
  const {
    phase,
    status,
    remainingMs,
    totalMs,
    completed,
    focusSeconds,
    itemId,
    setItemId,
    description,
    setDescription,
    setCustomMinutes,
    start,
    toggle,
    reset,
    skip,
    isPro,
  } = usePomodoro();

  const [editingTime, setEditingTime] = React.useState(false);
  const [draftMinutes, setDraftMinutes] = React.useState("25");

  const beginEditTime = () => {
    setDraftMinutes(String(Math.max(1, Math.round(totalMs / 60_000))));
    setEditingTime(true);
  };

  const commitTime = () => {
    const value = Number(draftMinutes);
    if (Number.isFinite(value) && value >= 1) setCustomMinutes(value);
    setEditingTime(false);
  };

  if (!isPro) {
    return (
      <ProGate
        title="Pomodoro is a Pro feature"
        description="Run focus rounds with real breaks, then see every completed focus block in today's timeline."
        features={["Focus and break cycles", "Automatic focus history", "Custom phase durations", "Presets and sounds"]}
      />
    );
  }

  const color = phaseColor(phase);
  const progress = totalMs > 0 ? (1 - remainingMs / totalMs) * 100 : 0;
  const statusLabel = status === "running" ? (phase === "focus" ? "Focusing" : "On break") : status === "paused" ? "Paused" : "Ready";
  const statusTone: StatusTone = status === "running" ? "success" : status === "paused" ? "warning" : "muted";

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusPill label={statusLabel} tone={statusTone} />
        <button
          type="button"
          onClick={beginEditTime}
          title="Edit phase duration"
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface-2/60 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-2 transition-colors hover:bg-surface-2 hover:text-text"
        >
          <Pencil className="h-3 w-3" />
          {Math.max(1, Math.round(totalMs / 60_000))} min phase
        </button>
      </div>

      <div className="relative flex flex-col items-center py-3 text-center md:py-5">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: `color-mix(in srgb, ${color} 14%, transparent)` }}
        />
        <p className="relative text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color }}>
          {phaseLabel(phase)}
        </p>

        {editingTime ? (
          <div className="relative mt-3 flex flex-col items-center">
            <div className="timer-clock flex items-end justify-center gap-2 text-text">
              <input
                autoFocus
                type="number"
                min={1}
                max={180}
                value={draftMinutes}
                onChange={(event) => setDraftMinutes(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                onBlur={commitTime}
                onKeyDown={(event) => {
                  if (event.key === "Enter") commitTime();
                  if (event.key === "Escape") setEditingTime(false);
                }}
                className="w-[2.15em] appearance-none border-b-2 bg-transparent text-center font-mono font-bold leading-none tracking-[-0.07em] tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                style={{ fontSize: "inherit", borderColor: color }}
                aria-label="Custom pomodoro minutes"
              />
              <span className="pb-[0.18em] text-[10px] font-bold uppercase tracking-[0.12em] text-muted-2">min</span>
            </div>
            <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-2">
              Enter to set · Esc to cancel
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={beginEditTime}
            title="Click the time to set a custom duration"
            aria-label="Edit pomodoro duration"
            className="group relative mt-3 rounded-2xl px-4 py-1 outline-none transition-colors hover:bg-surface-2/60 focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <span suppressHydrationWarning className="timer-clock block text-text">
              {mmss(remainingMs)}
            </span>
            <span className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.16em] text-muted-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <Pencil className="h-2.5 w-2.5" /> Click to edit
            </span>
          </button>
        )}

        <p suppressHydrationWarning className="relative mt-2 text-[11px] font-medium text-muted-2">
          {status === "running" ? "In progress" : status === "paused" ? "Paused — resume when ready" : `${completed} rounds today`}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">
          <span>{phaseLabel(phase)} progress</span>
          <span suppressHydrationWarning className="font-mono tabular-nums">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${Math.min(100, Math.max(0, progress))}%`,
              background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 56%, white))`,
            }}
          />
        </div>
      </div>

      <SessionFields
        items={items}
        projectId={itemId ?? ""}
        onProjectChange={(value) => setItemId(value || null)}
        details={description}
        onDetailsChange={setDescription}
        detailsPlaceholder="What are you focusing on?"
      />

      <div className="flex items-center gap-2">
        <Button
          size="lg"
          className="flex-1 gap-2"
          style={{ background: color, color: "white" }}
          onClick={status === "idle" ? start : toggle}
        >
          {status === "running" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
          {status === "running" ? "Pause" : status === "paused" ? "Resume" : "Start focus"}
        </Button>
        <Button size="lg" variant="outline" onClick={skip} title="Skip phase" aria-label="Skip phase" className="px-4">
          <SkipForward className="h-4 w-4" />
        </Button>
        <Button size="lg" variant="danger" onClick={reset} title="End pomodoro" aria-label="End pomodoro" className="px-4">
          <Square className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex items-center justify-between text-[10px] font-medium text-muted-2">
        <span>{completed} rounds today</span>
        <span>{formatDuration(focusSeconds, { zero: "0m" })} focused</span>
      </div>
    </div>
  );
}

export function TimerStudio({
  items,
  initialMode,
  defaultHourlyRateCents,
}: {
  items: ItemOption[];
  initialMode?: Mode;
  defaultHourlyRateCents: number | null;
}) {
  const [mode, setMode] = React.useState<Mode>(initialMode ?? "timer");
  const timer = useTimer();
  const pomodoro = usePomodoro();
  const autoSwitched = React.useRef(false);

  React.useEffect(() => {
    // An explicit ?mode= wins. Otherwise, if a pomodoro is already running (or
    // gets started) open its view so the page reflects what is actually active.
    if (initialMode || autoSwitched.current || pomodoro.status === "idle") return;
    autoSwitched.current = true;
    setMode("pomodoro");
  }, [initialMode, pomodoro.status]);
  const isPomodoro = mode === "pomodoro";
  const hasPomodoroSettings = isPomodoro && pomodoro.isPro;
  const color = isPomodoro
    ? phaseColor(pomodoro.phase)
    : timer.timer?.itemColor ?? "var(--primary)";

  return (
    <div className={cn("flex min-h-full flex-col gap-5", hasPomodoroSettings ? "h-auto" : "h-full")}>
      <section
        className={cn(
          "card relative flex flex-col overflow-hidden",
          hasPomodoroSettings ? "shrink-0" : "flex-1",
        )}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1"
          style={{ background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 18%, var(--surface)))` }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at 18% 0%, color-mix(in srgb, ${color} 9%, transparent), transparent 48%), linear-gradient(180deg, color-mix(in srgb, ${color} 3%, var(--surface)) 0%, var(--surface) 44%)`,
          }}
        />

        <div className="relative flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-surface/40 px-5 py-4 backdrop-blur">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "grid h-9 w-9 place-items-center rounded-xl",
                isPomodoro ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary",
              )}
            >
              {isPomodoro ? <Flame className="h-4 w-4" /> : <TimerIcon className="h-4 w-4" />}
            </span>
            <div>
              <h2 className="text-sm font-bold tracking-tight">{isPomodoro ? "Pomodoro" : "Timer"}</h2>
              <p className="text-[10px] text-muted">
                {isPomodoro ? "Focus, then take a real break" : "Track time against a project"}
              </p>
            </div>
          </div>

          <div className="flex rounded-xl border border-border bg-surface/80 p-0.5">
            {([
              { value: "timer", label: "Timer", icon: TimerIcon },
              { value: "pomodoro", label: "Pomodoro", icon: Flame },
            ] as const).map((option) => {
              const Icon = option.icon;
              const active = mode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMode(option.value)}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[10px] font-bold transition-colors",
                    active ? "bg-primary text-primary-contrast" : "text-muted hover:bg-surface-2 hover:text-text",
                  )}
                >
                  <Icon className="h-3 w-3" /> {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative flex flex-1 items-center p-5 md:p-7">{isPomodoro ? (
            <PomodoroContent items={items} />
          ) : (
            <TimerContent items={items} defaultHourlyRateCents={defaultHourlyRateCents} />
          )}</div>
      </section>

      {isPomodoro && pomodoro.isPro ? <PomodoroSettingsPanel /> : null}
    </div>
  );
}
