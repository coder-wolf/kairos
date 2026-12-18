import "server-only";

import type { Item, TimeSession } from "@prisma/client";
import { buildStackedSeries, totalSeconds } from "./analytics";
import type { RhythmBreakdown, RhythmPoint, RhythmSeries } from "./rhythm-types";
import {
  addDaysToKey,
  addMonthsToKey,
  monthStartKey,
  startOfDayKey,
  weekStartKey,
  type DateRange,
} from "./time";

const PALETTE = [
  "var(--primary)",
  "var(--accent)",
  "var(--success)",
  "var(--warning)",
  "var(--info)",
  "var(--danger)",
];

export type RhythmKind = "week" | "month";

export function rhythmRange(
  kind: RhythmKind,
  offset: number,
  timezone: string,
  weekStartsOn: number,
  now = new Date(),
): { range: DateRange; label: string; offset: number } {
  const safeOffset = Math.min(0, Math.trunc(Number.isFinite(offset) ? offset : 0));

  if (kind === "week") {
    const currentStart = weekStartKey(now, timezone, weekStartsOn);
    const startKey = addDaysToKey(currentStart, safeOffset * 7);
    const endKey = addDaysToKey(startKey, 7);
    const prevStartKey = addDaysToKey(startKey, -7);
    const endInclusive = addDaysToKey(endKey, -1);
    const label =
      safeOffset === 0
        ? "This week"
        : `${new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" }).format(
            new Date(`${startKey}T12:00:00Z`),
          )} – ${new Intl.DateTimeFormat("en-US", {
            timeZone: "UTC",
            month: "short",
            day: "numeric",
            year: "numeric",
          }).format(new Date(`${endInclusive}T12:00:00Z`))}`;

    return {
      offset: safeOffset,
      label,
      range: {
        start: startOfDayKey(startKey, timezone),
        end: startOfDayKey(endKey, timezone),
        prevStart: startOfDayKey(prevStartKey, timezone),
        prevEnd: startOfDayKey(startKey, timezone),
        label,
        preset: "week",
        granularity: "day",
      },
    };
  }

  const currentMonthStart = monthStartKey(now, timezone);
  const startMonth = addMonthsToKey(currentMonthStart.slice(0, 7), safeOffset);
  const startKey = `${startMonth}-01`;
  const endKey = `${addMonthsToKey(startMonth, 1)}-01`;
  const prevStartKey = `${addMonthsToKey(startMonth, -1)}-01`;
  const label =
    safeOffset === 0
      ? "This month"
      : new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", year: "numeric" }).format(
          new Date(`${startKey}T12:00:00Z`),
        );

  return {
    offset: safeOffset,
    label,
    range: {
      start: startOfDayKey(startKey, timezone),
      end: startOfDayKey(endKey, timezone),
      prevStart: startOfDayKey(prevStartKey, timezone),
      prevEnd: startOfDayKey(startKey, timezone),
      label,
      preset: "month",
      granularity: "day",
    },
  };
}

export function buildRhythmBreakdown({
  kind,
  offset,
  items,
  sessions,
  timezone,
  weekStartsOn,
  now = new Date(),
}: {
  kind: RhythmKind;
  offset: number;
  items: Item[];
  sessions: TimeSession[];
  timezone: string;
  weekStartsOn: number;
  now?: Date;
}): RhythmBreakdown {
  const { range, label, offset: safeOffset } = rhythmRange(kind, offset, timezone, weekStartsOn, now);
  const stacked = buildStackedSeries(sessions, range, timezone, (itemId) => itemId);
  const totals = new Map<string, number>();
  for (const point of stacked) {
    for (const [key, value] of Object.entries(point)) {
      if (key === "seconds" || typeof value !== "number") continue;
      totals.set(key, (totals.get(key) ?? 0) + value);
    }
  }

  const itemById = new Map(items.map((item) => [item.id, item] as const));
  const isSystemGroup = (id: string) => itemById.get(id)?.isSystem === true;
  const ranked = [...totals.entries()]
    .filter(([, seconds]) => seconds > 0)
    .sort((a, b) => Number(isSystemGroup(a[0])) - Number(isSystemGroup(b[0])) || b[1] - a[1]);
  const visible = ranked.slice(0, 6);
  const series: RhythmSeries[] = visible.map(([id, total], index) => {
    const item = itemById.get(id);
    return {
      id,
      name: item ? (item.isSystem ? "No project" : item.name) : "Untitled",
      color: item?.color ?? PALETTE[index % PALETTE.length],
      total,
    };
  });
  if (ranked.length > visible.length) {
    series.push({
      id: "__other__",
      name: "Other",
      color: "var(--muted)",
      total: ranked.slice(visible.length).reduce((sum, [, seconds]) => sum + seconds, 0),
    });
  }

  const allowed = new Set(series.map((entry) => entry.id));
  const points: RhythmPoint[] = stacked.map((point) => {
    const segments: Record<string, number> = {};
    for (const entry of series) segments[entry.id] = 0;
    for (const [key, value] of Object.entries(point)) {
      if (key === "seconds" || typeof value !== "number") continue;
      const id = allowed.has(key) ? key : "__other__";
      segments[id] = (segments[id] ?? 0) + value;
    }
    const shortLabel =
      kind === "week"
        ? point.shortLabel || point.label
        : (() => {
            const day = Number(point.key.slice(8));
            return day === 1 || day % 5 === 0 ? String(day) : "";
          })();
    return {
      label: point.label,
      shortLabel,
      seconds: point.seconds,
      segments,
    };
  });

  return {
    label,
    points,
    series,
    total: totalSeconds(sessions, range.start, range.end),
    previousTotal: totalSeconds(sessions, range.prevStart, range.prevEnd),
    offset: safeOffset,
    canGoForward: safeOffset < 0,
  };
}
