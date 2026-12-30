"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRightLeft, Clock3, Search, Square } from "lucide-react";
import { toast } from "sonner";
import {
  changeTimerItem,
  discardTimer,
  pauseTimer,
  resumeTimer,
  startTimer,
  stopTimer,
  updateTimerBilling,
  updateTimerDescription,
} from "@/app/actions/timer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { flattenItemOptions } from "@/lib/item-options";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ItemOption, TimerSnapshot } from "@/lib/types";
import { cn, formatClock, formatDuration } from "@/lib/utils";

type TimerContextValue = {
  timer: TimerSnapshot | null;
  elapsed: number;
  pending: boolean;
  start: (itemId?: string | null, description?: string, billable?: boolean) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  discard: () => void;
  setDescription: (description: string) => void;
  setBillable: (billable: boolean) => void;
  currency: string;
  openChangeItem: () => void;
  changeItem: (itemId: string | null) => void;
  windowOpen: boolean;
  openWindow: () => void;
  closeWindow: () => void;
};

const TimerContext = React.createContext<TimerContextValue | null>(null);

export function useTimer() {
  const context = React.useContext(TimerContext);
  if (!context) throw new Error("useTimer must be used inside TimerProvider");
  return context;
}

// Only sync while the user is actively using the app. Polling forever keeps
// serverless databases like Neon awake around the clock; event-driven sync on
// focus/visibility plus a slow active-session heartbeat keeps cross-device
// updates without burning compute while idle.
const TIMER_SYNC_INTERVAL_MS = 30_000;
const TIMER_IDLE_AFTER_MS = 90_000;

function sameTimerState(a: TimerSnapshot | null, b: TimerSnapshot | null) {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.itemId === b.itemId &&
    a.itemName === b.itemName &&
    a.itemColor === b.itemColor &&
    a.isUnassigned === b.isUnassigned &&
    a.status === b.status &&
    a.startedAt === b.startedAt &&
    a.accumulatedSeconds === b.accumulatedSeconds &&
    a.description === b.description &&
    a.source === b.source &&
    a.billable === b.billable &&
    a.hourlyRateCents === b.hourlyRateCents
  );
}

export function TimerProvider({
  initialTimer,
  items,
  reminder,
  currency,
  children,
}: {
  initialTimer: TimerSnapshot | null;
  items: ItemOption[];
  reminder: { enabled: boolean; minutes: number; repeatMinutes: number };
  currency: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [timer, setTimer] = React.useState<TimerSnapshot | null>(initialTimer);
  const [now, setNow] = React.useState(() => Date.now());
  const [pending, startTransition] = React.useTransition();
  const [conflict, setConflict] = React.useState<{ itemId: string | null; timer: TimerSnapshot } | null>(null);
  const [changeOpen, setChangeOpen] = React.useState(false);
  const [changeQuery, setChangeQuery] = React.useState("");
  const [windowOpen, setWindowOpen] = React.useState(false);
  const timerRef = React.useRef<TimerSnapshot | null>(timer);
  const localActionVersion = React.useRef(0);
  React.useEffect(() => {
    timerRef.current = timer;
  }, [timer]);
  const reminderState = React.useRef<{ timerId: string | null; nextAt: number }>({
    timerId: null,
    nextAt: 0,
  });
  const reminderSettingsRef = React.useRef(
    `${reminder.enabled}:${reminder.minutes}:${reminder.repeatMinutes}`,
  );
  const openWindow = React.useCallback(() => setWindowOpen(true), []);
  const closeWindow = React.useCallback(() => setWindowOpen(false), []);
  const runLocal = React.useCallback(async <T,>(operation: () => Promise<T>) => {
    localActionVersion.current += 1;
    try {
      return await operation();
    } finally {
      localActionVersion.current += 1;
    }
  }, []);

  const openChangeItem = React.useCallback(() => {
    setChangeQuery("");
    setChangeOpen(true);
  }, []);

  const changeItem = React.useCallback((itemId: string | null) => {
    startTransition(async () => {
      const result = await runLocal(() => changeTimerItem(itemId));
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if ("timer" in result) setTimer(result.timer);
      setChangeOpen(false);
      router.refresh();
    });
  }, [router, runLocal]);

  React.useEffect(() => {
    if (!timer || timer.status !== "RUNNING") return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [timer?.status, timer?.startedAt, timer]);

  const elapsed = React.useMemo(() => {
    if (!timer) return 0;
    if (timer.status === "PAUSED") return timer.accumulatedSeconds;
    const running = Math.max(0, (now - new Date(timer.startedAt).getTime()) / 1000);
    return timer.accumulatedSeconds + running;
  }, [timer, now]);

  React.useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    let lastActivityAt = Date.now();
    const markActive = () => {
      lastActivityAt = Date.now();
    };
    const isActive = () =>
      document.visibilityState === "visible" &&
      document.hasFocus() &&
      Date.now() - lastActivityAt < TIMER_IDLE_AFTER_MS;
    const poll = async (force = false) => {
      if (inFlight || cancelled) return;
      if (document.visibilityState === "hidden") return;
      if (!force && !isActive()) return;
      inFlight = true;
      const version = localActionVersion.current;
      try {
        const response = await fetch("/api/timer", { cache: "no-store", credentials: "same-origin" });
        if (!response.ok || cancelled) return;
        const data = (await response.json()) as { timer: TimerSnapshot | null };
        if (cancelled || version !== localActionVersion.current) return;
        const next = data.timer;
        if (sameTimerState(timerRef.current, next)) return;
        timerRef.current = next;
        setTimer(next);
        router.refresh();
      } catch {
        // Offline or transient; the next poll retries.
      } finally {
        inFlight = false;
      }
    };
    const onFocus = () => {
      markActive();
      void poll(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        markActive();
        void poll(true);
      }
    };
    const onActivity = () => markActive();
    const interval = window.setInterval(() => {
      if (isActive()) void poll();
    }, TIMER_SYNC_INTERVAL_MS);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    window.addEventListener("wheel", onActivity, { passive: true });
    window.addEventListener("touchstart", onActivity, { passive: true });
    document.addEventListener("scroll", onActivity, true);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("wheel", onActivity);
      window.removeEventListener("touchstart", onActivity);
      document.removeEventListener("scroll", onActivity, true);
    };
  }, [router]);

  const start = React.useCallback(
    (itemId?: string | null, description?: string, billable?: boolean) => {
      startTransition(async () => {
        const result = await runLocal(() =>
          startTimer(itemId ?? null, {
            ...(description ? { description } : {}),
            ...(billable !== undefined ? { billable } : {}),
          }),
        );
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        if ("conflict" in result) {
          setConflict({ itemId: itemId ?? null, timer: result.timer });
          return;
        }
        setTimer(result.timer);
        router.refresh();
      });
    },
    [router, runLocal],
  );

  const switchTo = (itemId: string | null) => {
    startTransition(async () => {
      const result = await runLocal(() => startTimer(itemId, { stopExisting: true }));
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if ("conflict" in result) return;
      setTimer(result.timer);
      setConflict(null);
      router.refresh();
    });
  };

  const pause = React.useCallback(() => {
    startTransition(async () => {
      const result = await runLocal(pauseTimer);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if ("timer" in result) setTimer(result.timer);
      router.refresh();
    });
  }, [router, runLocal]);

  const resume = React.useCallback(() => {
    startTransition(async () => {
      const result = await runLocal(resumeTimer);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if ("timer" in result) setTimer(result.timer);
      router.refresh();
    });
  }, [router, runLocal]);

  const stop = React.useCallback(() => {
    startTransition(async () => {
      const result = await runLocal(stopTimer);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setTimer(null);
      setWindowOpen(false);
      router.refresh();
    });
  }, [router, runLocal]);

  const playReminderChime = React.useCallback(() => {
    try {
      const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const context = new AudioCtor();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.36);
      oscillator.onended = () => void context.close();
    } catch {
      // Audio is optional; the notification still appears.
    }
  }, []);

  React.useEffect(() => {
    if (!timer) {
      reminderState.current = { timerId: null, nextAt: 0 };
      return;
    }
    if (!reminder.enabled) {
      reminderState.current = { timerId: null, nextAt: 0 };
      return;
    }
    if (timer.status !== "RUNNING") return;
    const threshold = reminder.minutes * 60;
    const repeat = reminder.repeatMinutes * 60;
    const settingsKey = `${reminder.enabled}:${reminder.minutes}:${reminder.repeatMinutes}`;
    if (reminderSettingsRef.current !== settingsKey) {
      reminderSettingsRef.current = settingsKey;
      reminderState.current = { timerId: timer.id, nextAt: threshold };
    }
    const state = reminderState.current;
    if (state.timerId !== timer.id) {
      reminderState.current = { timerId: timer.id, nextAt: threshold };
    }
    const nextAt = reminderState.current.nextAt;
    if (!Number.isFinite(nextAt) || elapsed < nextAt) return;

    const body = `${timer.itemName || "Your timer"} has been running for ${formatDuration(elapsed)}. Stop it or keep going?`;
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      const notification = new Notification("Timer still running", {
        body,
        tag: "kairos-long-timer",
        requireInteraction: true,
      });
      notification.onclick = () => {
        window.focus();
        openWindow();
        notification.close();
      };
    } else {
      toast.warning("Timer still running", {
        description: body,
        duration: 15_000,
        action: { label: "Stop timer", onClick: () => stop() },
      });
    }
    playReminderChime();
    reminderState.current = {
      timerId: timer.id,
      nextAt: repeat > 0 ? elapsed + repeat : Number.POSITIVE_INFINITY,
    };
  }, [elapsed, timer, reminder.enabled, reminder.minutes, reminder.repeatMinutes, openWindow, stop, playReminderChime]);

  const discard = React.useCallback(() => {
    startTransition(async () => {
      const result = await runLocal(discardTimer);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setTimer(null);
      setWindowOpen(false);
      router.refresh();
    });
  }, [router, runLocal]);

  const setDescription = React.useCallback(
    (description: string) => {
      startTransition(async () => {
        const result = await runLocal(() => updateTimerDescription(description));
        if (result.ok && "timer" in result) {
          setTimer(result.timer);
          router.refresh();
        }
      });
    },
    [router, runLocal],
  );

  const setBillable = React.useCallback(
    (billable: boolean) => {
      startTransition(async () => {
        const result = await runLocal(() => updateTimerBilling({ billable }));
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        if ("timer" in result) {
          setTimer(result.timer);
          router.refresh();
        }
      });
    },
    [router, runLocal],
  );

  const value = React.useMemo(
    () => ({
      timer,
      elapsed,
      pending,
      start,
      pause,
      resume,
      stop,
      discard,
      setDescription,
      setBillable,
      currency,
      openChangeItem,
      changeItem,
      windowOpen,
      openWindow,
      closeWindow,
    }),
    [
      timer,
      elapsed,
      pending,
      start,
      pause,
      resume,
      stop,
      discard,
      setDescription,
      setBillable,
      currency,
      openChangeItem,
      changeItem,
      windowOpen,
      openWindow,
      closeWindow,
    ],
  );

  return (
    <TimerContext.Provider value={value}>
      {children}
      <Dialog open={changeOpen} onOpenChange={setChangeOpen}>
        <DialogContent className="max-w-md p-0">
          <DialogHeader className="border-b border-border px-5 py-4">
            <DialogTitle>Change project</DialogTitle>
            <DialogDescription>
              Move the running session to another item. The time already tracked goes with it.
            </DialogDescription>
          </DialogHeader>
          <div className="border-b border-border p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
              <Input
                autoFocus
                value={changeQuery}
                onChange={(event) => setChangeQuery(event.target.value)}
                placeholder="Search items…"
                className="pl-9"
              />
            </div>
          </div>
          <div className="scroll-thin max-h-[45vh] overflow-y-auto p-2">
            {flattenItemOptions(items)
              .filter((option) => option.path.toLowerCase().includes(changeQuery.toLowerCase()))
              .map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => changeItem(option.id)}
                  disabled={pending}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-2 disabled:opacity-60",
                    timer?.itemId === option.id && "bg-primary-soft/60",
                  )}
                >
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm"
                    style={{ background: `${option.color ?? "#6366f1"}1f`, color: option.color ?? "#6366f1" }}
                  >
                    {option.icon ?? "•"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{option.label}</span>
                    <span className="block truncate text-[11px] text-muted">{option.path}</span>
                  </span>
                  {timer?.itemId === option.id ? (
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary">
                      Current
                    </span>
                  ) : null}
                </button>
              ))}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(conflict)} onOpenChange={(open) => !open && setConflict(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>You already have a timer running</DialogTitle>
            <DialogDescription>
              Kairos keeps one timer per person so the numbers stay honest. Stop the current session and start the new
              one, or keep tracking what you&apos;re doing.
            </DialogDescription>
          </DialogHeader>
          {conflict ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2/60 p-3.5">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-soft text-primary">
                  <Clock3 className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{conflict.timer.itemName}</p>
                  <p className="text-xs text-muted">
                    {formatClock(conflict.timer.accumulatedSeconds)} accumulated
                    {conflict.timer.status === "PAUSED" ? " · paused" : " · running"}
                  </p>
                </div>
              </div>
              <p className="text-xs leading-5 text-muted">
                Switching saves the session above to your history. Nothing is lost.
              </p>
            </div>
          ) : null}
          <DialogFooter className="sm:justify-between">
            <Button variant="ghost" onClick={() => setConflict(null)}>
              Keep current timer
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  if (!conflict) return;
                  startTransition(async () => {
                    const result = await runLocal(stopTimer);
                    if (result.ok) {
                      setTimer(null);
                      setWindowOpen(false);
                      router.refresh();
                    }
                  });
                }}
              >
                <Square className="h-3.5 w-3.5" />
                Just stop
              </Button>
              <Button onClick={() => conflict && switchTo(conflict.itemId)} loading={pending}>
                <ArrowRightLeft className="h-3.5 w-3.5" />
                Stop & switch
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TimerContext.Provider>
  );
}
