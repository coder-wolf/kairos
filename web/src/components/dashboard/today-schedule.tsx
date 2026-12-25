"use client";

import * as React from "react";
import { formatInTimeZone } from "date-fns-tz";
import { CalendarRange, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuickActions } from "@/components/quick-actions";
import { useTimer } from "@/components/timer/timer-provider";
import { addDaysToKey, endOfDayKey, startOfDayKey } from "@/lib/time";
import type { SessionRow } from "@/lib/types";
import { calculateBillableAmount } from "@/lib/billing-rates";
import { cn, formatDuration } from "@/lib/utils";

const HOURS_PER_COLUMN = 12;
const ROW_HEIGHT = 18;
const COLUMN_HEIGHT = HOURS_PER_COLUMN * ROW_HEIGHT;

type Segment = {
  session: SessionRow;
  startMin: number;
  endMin: number;
  lane: number;
  lanes: number;
  color: string;
};

function layout(segments: Omit<Segment, "lane" | "lanes">[]): Segment[] {
  const sorted = [...segments].sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);
  const placed: Segment[] = [];
  let group: Segment[] = [];
  let groupEnd = -1;

  const flush = () => {
    if (group.length === 0) return;
    const laneEnds: number[] = [];
    for (const segment of group) {
      let lane = laneEnds.findIndex((end) => end <= segment.startMin);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(segment.endMin);
      } else {
        laneEnds[lane] = segment.endMin;
      }
      segment.lane = lane;
    }
    const lanes = laneEnds.length;
    for (const segment of group) {
      segment.lanes = lanes;
      placed.push(segment);
    }
    group = [];
    groupEnd = -1;
  };

  for (const segment of sorted) {
    if (group.length > 0 && segment.startMin >= groupEnd) flush();
    group.push({ ...segment, lane: 0, lanes: 1 });
    groupEnd = Math.max(groupEnd, segment.endMin);
  }
  flush();
  return placed;
}

function hourShort(hour: number) {
  if (hour === 0) return "12a";
  if (hour < 12) return `${hour}a`;
  if (hour === 12) return "12p";
  return `${hour - 12}p`;
}

export function TodaySchedule({
  initialSessions,
  timezone,
  todayKey,
}: {
  initialSessions: SessionRow[];
  timezone: string;
  todayKey: string;
}) {
  const { openManualTime } = useQuickActions();
  const { timer, elapsed, openWindow } = useTimer();
  const [now, setNow] = React.useState(() => Date.now());
  const [dateKey, setDateKey] = React.useState(todayKey);
  const [cache, setCache] = React.useState<Record<string, SessionRow[]>>({});

  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const isToday = dateKey === todayKey;
  const daySessions = React.useMemo(
    () => (isToday ? initialSessions : cache[dateKey] ?? []),
    [isToday, initialSessions, cache, dateKey],
  );
  const loading = !isToday && !cache[dateKey];

  React.useEffect(() => {
    if (dateKey === todayKey || cache[dateKey]) return;
    let cancelled = false;
    fetch(`/api/sessions/day?date=${dateKey}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { sessions?: SessionRow[] } | null) => {
        if (cancelled || !data || !Array.isArray(data.sessions)) return;
        setCache((current) => ({ ...current, [dateKey]: data.sessions! }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cache is read as a guard only
  }, [dateKey, todayKey]);

  const liveSession = React.useMemo<SessionRow | null>(() => {
    if (!isToday || !timer) return null;
    const start = new Date(timer.startedAt);
    const end = new Date(start.getTime() + elapsed * 1000);
    if (end.getTime() <= start.getTime()) return null;
    return {
      id: `live-${timer.id}`,
      itemId: timer.itemId,
      itemName: timer.itemName,
      itemColor: timer.itemColor,
      itemPath: timer.itemName,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      durationSeconds: Math.round(elapsed),
      description: timer.description ?? null,
      source: timer.source,
      billable: timer.billable,
      hourlyRateCents: timer.hourlyRateCents,
      billableAmountCents: calculateBillableAmount(Math.round(elapsed), timer.hourlyRateCents, timer.billable),
      invoiceId: null,
    };
  }, [isToday, timer, elapsed]);

  const { columns, totalSeconds } = React.useMemo(() => {
    const dayStart = startOfDayKey(dateKey, timezone);
    const dayEnd = endOfDayKey(dateKey, timezone);
    const all = liveSession ? [...daySessions, liveSession] : daySessions;
    const raw: Array<Array<Omit<Segment, "lane" | "lanes">>> = [[], []];
    let total = 0;

    for (const session of all) {
      const start = new Date(session.startTime);
      const end = new Date(session.endTime);
      if (start >= dayEnd || end <= dayStart) continue;
      const visibleStart = start < dayStart ? dayStart : start;
      const visibleEnd = end > dayEnd ? dayEnd : end;
      const startMin = (visibleStart.getTime() - dayStart.getTime()) / 60_000;
      const endMin = (visibleEnd.getTime() - dayStart.getTime()) / 60_000;
      if (endMin <= startMin) continue;
      total += (endMin - startMin) * 60;
      for (let index = 0; index < 2; index++) {
        const columnStart = index * 60 * HOURS_PER_COLUMN;
        const columnEnd = columnStart + 60 * HOURS_PER_COLUMN;
        const from = Math.max(startMin, columnStart);
        const to = Math.min(endMin, columnEnd);
        if (to <= from) continue;
        raw[index].push({
          session,
          startMin: from - columnStart,
          endMin: to - columnStart,
          color: session.itemColor ?? "var(--primary)",
        });
      }
    }

    return {
      columns: raw.map((segments) => layout(segments)),
      totalSeconds: Math.round(total),
    };
  }, [daySessions, liveSession, dateKey, timezone]);

  const nowParts = React.useMemo(() => {
    const hour = Number(formatInTimeZone(new Date(now), timezone, "H"));
    const minute = Number(formatInTimeZone(new Date(now), timezone, "m"));
    const minutes = hour * 60 + minute;
    return { column: minutes >= 720 ? 1 : 0, offset: minutes % 720 };
  }, [now, timezone]);

  const dateLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(`${dateKey}T12:00:00Z`));
  const hasEntries = columns.some((column) => column.length > 0);

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-gradient-to-b from-surface-2/40 to-surface px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary">
            <CalendarRange className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold tracking-tight">Calendar</h2>
            <p className="text-[10px] text-muted">
              {isToday ? "Today · " : ""}
              {dateLabel} · {formatDuration(totalSeconds, { zero: "no time yet" })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDateKey(addDaysToKey(dateKey, -1))}
            aria-label="Previous day"
            className="grid h-7 w-7 place-items-center rounded-lg border border-border bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDateKey(todayKey)}
            disabled={isToday}
            className={cn(
              "inline-flex h-7 items-center rounded-lg border px-2 text-[10px] font-bold transition-colors",
              isToday
                ? "border-transparent bg-primary-soft text-primary"
                : "border-border bg-surface text-muted hover:bg-surface-2 hover:text-text",
            )}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDateKey(addDaysToKey(dateKey, 1))}
            aria-label="Next day"
            className="grid h-7 w-7 place-items-center rounded-lg border border-border bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className={cn("p-4 transition-opacity", loading && "opacity-50")}>
        <div className="grid grid-cols-2 gap-3">
          {[0, 12].map((startHour, index) => (
            <div key={startHour} className="grid grid-cols-[24px_1fr] gap-1" style={{ height: COLUMN_HEIGHT }}>
              <div className="relative">
                {[0, 3, 6, 9].map((hour) => (
                  <span
                    key={hour}
                    className="absolute right-0 -translate-y-1/2 font-mono text-[8px] tabular-nums text-muted-2"
                    style={{ top: hour * ROW_HEIGHT }}
                  >
                    {hourShort(startHour + hour)}
                  </span>
                ))}
              </div>
              <div
                className="relative overflow-hidden rounded-lg border border-border bg-surface-2/25"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(to bottom, color-mix(in srgb, var(--border) 65%, transparent) 0 1px, transparent 1px 18px)",
                }}
              >
                {columns[index].map((segment) => {
                  const top = (segment.startMin / 60) * ROW_HEIGHT;
                  const height = Math.max(12, ((segment.endMin - segment.startMin) / 60) * ROW_HEIGHT);
                  const width = 100 / segment.lanes;
                  const live = segment.session.id.startsWith("live-");
                  const compact = height < 18;
                  const showTime = height >= 32;
                  return (
                    <button
                      key={`${segment.session.id}-${startHour}-${segment.startMin}-${segment.lane}`}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        if (live) openWindow();
                        else openManualTime({ itemId: segment.session.itemId, session: segment.session, timezone });
                      }}
                      title={`${segment.session.itemName}${segment.session.description ? ` · ${segment.session.description}` : ""}\n${formatInTimeZone(new Date(segment.session.startTime), timezone, "h:mm a")} – ${formatInTimeZone(new Date(segment.session.endTime), timezone, "h:mm a")} · ${formatDuration(segment.session.durationSeconds, { showSeconds: true })}`}
                      className={cn(
                        "absolute z-10 overflow-hidden rounded-[5px] px-1 py-px text-left shadow-[0_1px_2px_rgba(10,10,25,0.18)] transition-all hover:z-20 hover:brightness-110",
                        live && "ring-1 ring-danger/60",
                      )}
                      style={{
                        top,
                        height,
                        left: `calc(${(segment.lane / segment.lanes) * 100}% + 1px)`,
                        width: `calc(${width}% - 2px)`,
                        background: `linear-gradient(180deg, color-mix(in srgb, ${segment.color} 46%, var(--surface)) 0%, color-mix(in srgb, ${segment.color} 30%, var(--surface)) 100%)`,
                        border: `1px solid color-mix(in srgb, ${segment.color} 55%, transparent)`,
                        borderLeft: `3px solid ${segment.color}`,
                      }}
                    >
                      <span className="flex items-baseline justify-between gap-1">
                        <span
                          className={cn("truncate font-bold", compact ? "text-[7px] leading-[9px]" : "text-[8px] leading-[10px]")}
                          style={{ color: `color-mix(in srgb, ${segment.color} 22%, var(--text))` }}
                        >
                          {segment.session.itemName}
                        </span>
                        {!compact ? (
                          <span
                            className="shrink-0 font-mono text-[7px] font-bold tabular-nums leading-[10px]"
                            style={{ color: `color-mix(in srgb, ${segment.color} 30%, var(--text))` }}
                          >
                            {formatDuration(segment.session.durationSeconds)}
                          </span>
                        ) : null}
                      </span>
                      {showTime ? (
                        <span className="block truncate text-[7px] font-medium leading-[9px] text-muted">
                          {formatInTimeZone(new Date(segment.session.startTime), timezone, "h:mm")}–
                          {formatInTimeZone(new Date(segment.session.endTime), timezone, "h:mm")}
                        </span>
                      ) : null}
                    </button>
                  );
                })}

                {isToday && nowParts.column === index ? (
                  <div
                    className="pointer-events-none absolute inset-x-0 z-20 flex items-center gap-1"
                    style={{ top: (nowParts.offset / 60) * ROW_HEIGHT }}
                    suppressHydrationWarning
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
                    <span className="h-px flex-1 bg-danger/80" />
                    <span className="rounded-full bg-danger px-1 text-[7px] font-bold tabular-nums text-white">
                      {formatInTimeZone(new Date(now), timezone, "h:mm")}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        {!hasEntries ? (
          <p className="mt-3 text-center text-[10px] text-muted-2">No entries on this day.</p>
        ) : null}
      </div>
    </section>
  );
}
