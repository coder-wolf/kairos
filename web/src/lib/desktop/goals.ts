import type { Goal, Item } from "@prisma/client";
import { db } from "@/lib/db";
import {
  buildHabitHeatmap,
  computeGoalProgress,
  computeStreaks,
  dailyTotalsForGoal,
  goalItemIds,
  type GoalWithItem,
} from "@/lib/goals";
import { getAncestorPath } from "@/lib/items";
import { addDaysToKey, startOfDayKey, toDateKey, weekdayOfKey } from "@/lib/time";

const HEATMAP_WEEKS = 24;

type GoalRecord = Goal & {
  item: Item | null;
  items: Array<{ itemId: string; item: Item | null }>;
};

export async function desktopGoals({
  workspaceId,
  timezone,
  weekStartsOn,
  weekendDays,
  month,
}: {
  workspaceId: string;
  timezone: string;
  weekStartsOn: number;
  weekendDays: number[];
  month: string;
}) {
  const now = new Date();
  const todayKey = toDateKey(now, timezone);
  const [monthYear, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(monthYear, monthNumber, 0)).getUTCDate();
  const monthStartKey = `${month}-01`;
  const nextMonthKey = `${monthNumber === 12 ? monthYear + 1 : monthYear}-${String(
    monthNumber === 12 ? 1 : monthNumber + 1,
  ).padStart(2, "0")}`;
  const monthStart = startOfDayKey(monthStartKey, timezone);
  const monthEnd = startOfDayKey(`${nextMonthKey}-01`, timezone);
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(`${month}-01T12:00:00Z`));

  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const key = `${month}-${String(index + 1).padStart(2, "0")}`;
    const weekday = weekdayOfKey(key);
    return {
      key,
      day: index + 1,
      weekday,
      isToday: key === todayKey,
      isWeekend: weekendDays.includes(weekday),
      isFuture: key > todayKey,
    };
  });

  const goals = (await db.goal.findMany({
    where: { workspaceId, status: { not: "ARCHIVED" } },
    include: { item: true, items: { include: { item: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
  })) as GoalRecord[];
  const items = await db.item.findMany({ where: { workspaceId } });

  const earliest = goals.length
    ? Math.min(...goals.map((goal) => goal.startDate.getTime()))
    : now.getTime() - 120 * 86_400_000;
  const since = new Date(Math.max(earliest, now.getTime() - 420 * 86_400_000));
  const tomorrowStart = startOfDayKey(addDaysToKey(todayKey, 1), timezone);

  const sessionSelect = {
    itemId: true,
    startTime: true,
    endTime: true,
    durationSeconds: true,
  } as const;
  const [monthSessions, sessions] = await Promise.all([
    db.timeSession.findMany({
      where: { workspaceId, startTime: { lt: monthEnd }, endTime: { gt: monthStart } },
      select: sessionSelect,
    }),
    db.timeSession.findMany({
      where: { workspaceId, startTime: { lt: tomorrowStart }, endTime: { gt: since } },
      select: sessionSelect,
    }),
  ]);

  const rows = goals.map((goal) => {
    const withItem = goal as unknown as GoalWithItem;
    const progress = computeGoalProgress(withItem, items, sessions, timezone, weekStartsOn, now);
    const habit = goal.periodType === "DAILY" || goal.periodType === "WEEKLY";
    const streak = habit ? computeStreaks(withItem, items, sessions, timezone, weekStartsOn, now) : null;
    const dailyTotals = dailyTotalsForGoal(withItem, items, monthSessions, timezone);
    const goalStartKey = toDateKey(goal.startDate, timezone);
    const goalEndKey = goal.endDate ? toDateKey(goal.endDate, timezone) : null;
    const scheduledDays = new Set(goal.daysOfWeek);

    const cells: Record<string, { seconds: number; scheduled: boolean; active: boolean }> = {};
    let monthSeconds = 0;
    for (const day of days) {
      const scheduled = scheduledDays.size === 0 || scheduledDays.has(day.weekday);
      const active =
        scheduled &&
        !day.isFuture &&
        day.key >= goalStartKey &&
        (!goalEndKey || day.key <= goalEndKey);
      const seconds = active ? Math.round(dailyTotals.get(day.key) ?? 0) : 0;
      if (active) monthSeconds += seconds;
      cells[day.key] = { seconds, scheduled, active };
    }

    const periodDays =
      goal.periodType === "DAILY"
        ? 1
        : goal.periodType === "WEEKLY"
          ? 7
          : goal.periodType === "MONTHLY"
            ? daysInMonth
            : Math.max(
                1,
                Math.round(
                  (new Date(`${goalEndKey ?? todayKey}T12:00:00Z`).getTime() -
                    new Date(`${goalStartKey}T12:00:00Z`).getTime()) /
                    86_400_000,
                ) + 1,
              );
    const scheduledCount = goal.daysOfWeek.length > 0 ? goal.daysOfWeek.length : periodDays;
    const expectedDailySeconds =
      goal.periodType === "DAILY"
        ? goal.targetSeconds
        : goal.targetSeconds / Math.max(1, scheduledCount);
    const lifetimeTotals = dailyTotalsForGoal(withItem, items, sessions, timezone);
    const heatmap = buildHabitHeatmap(
      goal,
      lifetimeTotals,
      expectedDailySeconds,
      timezone,
      weekStartsOn,
      now,
      HEATMAP_WEEKS,
    ).map((day) => ({ ...day, seconds: Math.round(day.seconds) }));

    const path = goalItemIds(goal)
      .map((id) => getAncestorPath(items, id).map((entry) => entry.name).join(" / "))
      .filter(Boolean)
      .join(" · ");
    const primary = goal.item ?? items.find((item) => item.id === goal.itemId) ?? null;

    return {
      id: goal.id,
      name: goal.name,
      itemId: goal.itemId,
      itemName: primary?.name ?? "Goal",
      itemPath: path,
      itemColor: primary?.color ?? null,
      status: goal.status,
      periodType: goal.periodType,
      targetSeconds: goal.targetSeconds,
      daysOfWeek: goal.daysOfWeek,
      startDate: goal.startDate.toISOString(),
      endDate: goal.endDate?.toISOString() ?? null,
      isHabit: habit,
      progress: {
        actualSeconds: Math.round(progress.actualSeconds),
        targetSeconds: Math.round(progress.targetSeconds),
        percent: progress.percent,
        remainingSeconds: Math.round(progress.remainingSeconds),
        status: progress.status,
        periodLabel: progress.periodLabel,
        pace: progress.pace,
        timeRemainingSeconds: progress.timeRemainingSeconds,
      },
      streak: streak
        ? {
            current: streak.current,
            longest: streak.longest,
            consistency: streak.consistency,
          }
        : null,
      cells,
      expectedDailySeconds,
      monthSeconds: Math.round(monthSeconds),
      heatmap,
    };
  });

  return {
    month,
    monthLabel,
    todayKey,
    days,
    goals: rows,
  };
}
