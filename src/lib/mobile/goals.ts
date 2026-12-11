import type { Goal, Item } from "@prisma/client";
import { db } from "@/lib/db";
import { getPlanForUser } from "@/lib/billing";
import {
  actualSecondsInPeriod,
  computeGoalProgress,
  computeStreaks,
  dailyTotalsForGoal,
  goalItemIds,
  goalPeriods,
  targetForPeriod,
  type GoalWithItem,
} from "@/lib/goals";
import { getAncestorPath } from "@/lib/items";
import { addDaysToKey, startOfDayKey, toDateKey, weekdayOfKey } from "@/lib/time";

export type MobileGoalDay = {
  date: string;
  seconds: number;
  targetSeconds: number;
  percent: number;
  scheduled: boolean;
  complete: boolean;
  future: boolean;
};

export type MobileGoal = {
  id: string;
  name: string;
  itemId: string;
  itemName: string;
  itemPath: string;
  itemColor: string | null;
  status: string;
  periodType: string;
  targetSeconds: number;
  daysOfWeek: number[];
  startDate: string;
  endDate: string | null;
  isHabit: boolean;
  progress: {
    actualSeconds: number;
    targetSeconds: number;
    percent: number;
    remainingSeconds: number;
    status: string;
    periodLabel: string;
    pace: number;
    timeRemainingSeconds: number;
  };
  streak: {
    current: number;
    longest: number;
    consistency: number;
  };
  heatmap: MobileGoalDay[];
  periods: Array<{
    startKey: string;
    label: string;
    actualSeconds: number;
    targetSeconds: number;
    percent: number;
    complete: boolean;
  }>;
};

type GoalRecord = Goal & {
  item: Item | null;
  items: Array<{ itemId: string; item: Item | null }>;
};

function monthDays(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return Array.from({ length: count }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, "0")}`;
    return { date, weekday: weekdayOfKey(date), day: index + 1 };
  });
}

function expectedDailySeconds(goal: GoalRecord, daysInMonth: number) {
  if (goal.periodType === "DAILY") return goal.targetSeconds;
  if (goal.periodType === "WEEKLY") {
    return goal.targetSeconds / Math.max(1, goal.daysOfWeek.length || 7);
  }
  if (goal.periodType === "MONTHLY") return goal.targetSeconds / Math.max(1, daysInMonth);
  const start = new Date(goal.startDate).getTime();
  const end = goal.endDate ? new Date(goal.endDate).getTime() : Date.now();
  const days = Math.max(1, Math.round((end - start) / 86_400_000) + 1);
  return goal.targetSeconds / days;
}

function goalToMobile(
  goal: GoalRecord,
  items: Item[],
  sessions: Parameters<typeof dailyTotalsForGoal>[2],
  timezone: string,
  weekStartsOn: number,
  month: string,
  now: Date,
): MobileGoal {
  const withItem = goal as unknown as GoalWithItem;
  const progress = computeGoalProgress(withItem, items, sessions, timezone, weekStartsOn, now);
  const streak = computeStreaks(withItem, items, sessions, timezone, weekStartsOn, now);
  const totals = dailyTotalsForGoal(withItem, items, sessions, timezone);
  const days = monthDays(month);
  const goalStartKey = toDateKey(goal.startDate, timezone);
  const goalEndKey = goal.endDate ? toDateKey(goal.endDate, timezone) : null;
  const todayKey = toDateKey(now, timezone);
  const scheduledDays = new Set(goal.daysOfWeek);
  const expected = expectedDailySeconds(goal, days.length);

  const heatmap = days.map((day) => {
    const scheduled = scheduledDays.size === 0 || scheduledDays.has(day.weekday);
    const future = day.date > todayKey;
    const active =
      scheduled &&
      day.date >= goalStartKey &&
      (!goalEndKey || day.date <= goalEndKey);
    const seconds = active && !future ? (totals.get(day.date) ?? 0) : 0;
    const percent = expected > 0 ? (seconds / expected) * 100 : 0;
    return {
      date: day.date,
      seconds: Math.round(seconds),
      targetSeconds: Math.round(expected),
      percent,
      scheduled,
      complete: active && percent >= 100,
      future,
    };
  });

  const periods = goalPeriods(withItem, timezone, weekStartsOn, { now, count: 6 }).map((period) => {
    const actual = actualSecondsInPeriod(totals, period);
    const target = targetForPeriod(goal, period.start);
    const percent = target > 0 ? (actual / target) * 100 : 0;
    return {
      startKey: period.startKey,
      label: period.label,
      actualSeconds: Math.round(actual),
      targetSeconds: Math.round(target),
      percent,
      complete: percent >= 100,
    };
  });

  const linkedIds = goalItemIds(goal);
  const path = linkedIds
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
    isHabit: goal.periodType === "DAILY" || goal.periodType === "WEEKLY",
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
    streak: {
      current: streak.current,
      longest: streak.longest,
      consistency: streak.consistency,
    },
    heatmap,
    periods,
  };
}

export async function mobileGoals({
  workspaceId,
  timezone,
  weekStartsOn,
  month,
}: {
  workspaceId: string;
  timezone: string;
  weekStartsOn: number;
  month: string;
}) {
  const now = new Date();
  const goals = await db.goal.findMany({
    where: { workspaceId, status: { not: "ARCHIVED" } },
    include: { item: true, items: { include: { item: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
  });
  const items = await db.item.findMany({ where: { workspaceId } });

  const earliest = goals.length
    ? Math.min(...goals.map((goal) => goal.startDate.getTime()))
    : now.getTime() - 120 * 86_400_000;
  const since = new Date(Math.max(earliest, now.getTime() - 420 * 86_400_000));
  const until = new Date(now.getTime() + 86_400_000);
  const sessions = await db.timeSession.findMany({
    where: { workspaceId, startTime: { lt: until }, endTime: { gt: since } },
    select: { itemId: true, startTime: true, endTime: true, durationSeconds: true },
  });

  return {
    month,
    goals: goals.map((goal) =>
      goalToMobile(goal, items, sessions, timezone, weekStartsOn, month, now),
    ),
  };
}

export async function createMobileGoal({
  userId,
  workspaceId,
  timezone,
  body,
}: {
  userId: string;
  workspaceId: string;
  timezone: string;
  body: {
    name?: string;
    itemIds?: string[];
    targetSeconds?: number;
    periodType?: string;
    daysOfWeek?: number[];
    startDate?: string;
    endDate?: string | null;
    reminder?: boolean;
  };
}) {
  const name = body.name?.trim();
  const itemIds = Array.from(new Set((body.itemIds ?? []).filter(Boolean)));
  const targetSeconds = Math.max(0, Math.round(body.targetSeconds ?? 0));
  const periodType = body.periodType ?? "DAILY";
  const validPeriods = new Set(["DAILY", "WEEKLY", "MONTHLY", "CUSTOM"]);

  if (!name) return { error: "Give the goal a name." };
  if (itemIds.length === 0) return { error: "Link at least one project." };
  if (targetSeconds < 1) return { error: "Choose a target duration." };
  if (!validPeriods.has(periodType)) return { error: "Choose a valid period." };

  const items = await db.item.findMany({
    where: { workspaceId, id: { in: itemIds }, archivedAt: null },
    select: { id: true },
  });
  if (items.length !== itemIds.length) return { error: "One of those projects is unavailable." };

  const plan = await getPlanForUser(userId);
  if (plan.goalLimit != null) {
    const active = await db.goal.count({
      where: { workspaceId, status: { in: ["ACTIVE", "PAUSED"] } },
    });
    if (active >= plan.goalLimit) {
      return { error: `Free accounts can have ${plan.goalLimit} active goals. Upgrade on the web for more.` };
    }
  }

  const startDate = body.startDate ? new Date(body.startDate) : new Date();
  const endDate = body.endDate ? new Date(body.endDate) : null;
  if (Number.isNaN(startDate.getTime())) return { error: "Choose a valid start date." };
  if (endDate && Number.isNaN(endDate.getTime())) return { error: "Choose a valid end date." };
  if (endDate && endDate <= startDate) return { error: "The end date must be after the start date." };

  const goal = await db.goal.create({
    data: {
      workspaceId,
      itemId: itemIds[0],
      name,
      targetSeconds,
      periodType: periodType as "DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM",
      daysOfWeek: body.daysOfWeek ?? [],
      startDate,
      endDate,
      reminder: body.reminder ?? false,
      items: { create: itemIds.map((itemId) => ({ itemId })) },
    },
    select: { id: true },
  });

  return { id: goal.id, timezone };
}

export async function updateMobileGoal({
  workspaceId,
  id,
  body,
}: {
  workspaceId: string;
  id: string;
  body: {
    name?: string;
    itemIds?: string[];
    targetSeconds?: number;
    periodType?: string;
    daysOfWeek?: number[];
    startDate?: string;
    endDate?: string | null;
    reminder?: boolean;
    status?: string;
  };
}) {
  const goal = await db.goal.findFirst({ where: { id, workspaceId } });
  if (!goal) return { error: "That goal no longer exists." };

  if (body.itemIds && body.itemIds.length > 0) {
    const itemIds = Array.from(new Set(body.itemIds.filter(Boolean)));
    const items = await db.item.findMany({
      where: { workspaceId, id: { in: itemIds }, archivedAt: null },
      select: { id: true },
    });
    if (items.length !== itemIds.length) return { error: "One of those projects is unavailable." };
    await db.goalItem.deleteMany({ where: { goalId: id } });
    await db.goalItem.createMany({ data: itemIds.map((itemId) => ({ goalId: id, itemId })) });
  }

  const startDate = body.startDate ? new Date(body.startDate) : undefined;
  const endDate =
    body.endDate === null ? null : body.endDate ? new Date(body.endDate) : undefined;

  await db.goal.update({
    where: { id },
    data: {
      ...(body.name?.trim() ? { name: body.name.trim() } : {}),
      ...(body.itemIds?.[0] ? { itemId: body.itemIds[0] } : {}),
      ...(body.targetSeconds && body.targetSeconds > 0
        ? { targetSeconds: Math.round(body.targetSeconds) }
        : {}),
      ...(body.periodType ? { periodType: body.periodType as "DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM" } : {}),
      ...(body.daysOfWeek ? { daysOfWeek: body.daysOfWeek } : {}),
      ...(startDate ? { startDate } : {}),
      ...(endDate !== undefined ? { endDate } : {}),
      ...(body.reminder !== undefined ? { reminder: body.reminder } : {}),
      ...(body.status && ["ACTIVE", "PAUSED", "ARCHIVED"].includes(body.status)
        ? { status: body.status as "ACTIVE" | "PAUSED" | "ARCHIVED" }
        : {}),
    },
  });
  return { ok: true, timezone: "UTC" };
}
