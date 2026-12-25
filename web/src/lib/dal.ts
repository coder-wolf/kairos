import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import type { Goal, Item, TimerState } from "@prisma/client";
import { db } from "./db";
import { getSession } from "./session";
import type { GoalSummary, ItemOption, SessionRow, TimerSnapshot, UserSummary } from "./types";
import { getAncestorPath } from "./items";
import { isBillingEntitled, planSummary } from "./plan";

export const verifySession = cache(async () => {
  const session = await getSession();
  if (!session?.userId) redirect("/login");
  return { userId: session.userId, sessionVersion: session.sessionVersion ?? 0 };
});

export const getCurrentUser = cache(async () => {
  const { userId, sessionVersion } = await verifySession();
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { workspace: true, billing: true },
  });
  if (!user?.workspace || user.sessionVersion !== sessionVersion) redirect("/api/auth/clear");
  return user;
});

export type AppContext = {
  user: UserSummary;
  items: Item[];
  goals: Array<Goal & { item: Item }>;
  timer: TimerSnapshot | null;
};

export function toUserSummary(user: {
  id: string;
  name: string;
  email: string;
  timezone: string;
  weekStartsOn: number;
  weekendDays: number[];
  theme: string;
  timerReminderEnabled: boolean;
  timerReminderMinutes: number;
  timerReminderRepeatMinutes: number;
  billing?: { status: string; endsAt: Date | null; currentPeriodEnd: Date | null; renewsAt: Date | null } | null;
  workspace: {
    id: string;
    name: string;
    icon: string | null;
    currency: string;
    defaultHourlyRateCents: number | null;
  };
}): UserSummary {
  const plan = planSummary(isBillingEntitled(user.billing));
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    timezone: user.timezone,
    weekStartsOn: user.weekStartsOn,
    weekendDays: user.weekendDays,
    theme: user.theme,
    timerReminderEnabled: user.timerReminderEnabled,
    timerReminderMinutes: user.timerReminderMinutes,
    timerReminderRepeatMinutes: user.timerReminderRepeatMinutes,
    plan: plan.plan,
    isPro: plan.isPro,
    workspace: {
      id: user.workspace.id,
      name: user.workspace.name,
      icon: user.workspace.icon,
      currency: user.workspace.currency,
      defaultHourlyRateCents: user.workspace.defaultHourlyRateCents,
    },
  };
}

export function toTimerSnapshot(
  timer: (TimerState & { item: Item }) | null,
  now = new Date(),
): TimerSnapshot | null {
  if (!timer) return null;
  const runningSeconds =
    timer.status === "RUNNING" ? Math.max(0, (now.getTime() - timer.startedAt.getTime()) / 1000) : 0;
  return {
    id: timer.id,
    itemId: timer.itemId,
    itemName: timer.item.isSystem ? "Unassigned" : timer.item.name,
    itemColor: timer.item.color,
    isUnassigned: timer.item.isSystem,
    status: timer.status,
    startedAt: timer.startedAt.toISOString(),
    accumulatedSeconds: timer.accumulatedSeconds,
    elapsedSeconds: Math.floor(timer.accumulatedSeconds + runningSeconds),
    description: timer.description,
    source: timer.source,
    billable: timer.billable ?? false,
    hourlyRateCents: timer.hourlyRateCents ?? null,
  };
}

export const getAppContext = cache(async (): Promise<AppContext> => {
  const user = await getCurrentUser();
  const workspace = user.workspace!;

  const [items, goals, timer] = await Promise.all([
    db.item.findMany({
      where: { workspaceId: workspace.id },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    db.goal.findMany({
      where: { workspaceId: workspace.id },
      orderBy: [{ createdAt: "asc" }],
      include: { item: true, items: { include: { item: true } } },
    }),
    db.timerState.findUnique({
      where: { userId: user.id },
      include: { item: true },
    }),
  ]);

  return {
    user: toUserSummary({ ...user, workspace }),
    items,
    goals,
    timer: toTimerSnapshot(timer),
  };
});

export function toItemOptions(items: Item[]): ItemOption[] {
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    parentId: item.parentId,
    type: item.type,
    color: item.color,
    description: item.description,
    icon: item.icon,
    isSystem: item.isSystem,
    billable: item.billable ?? null,
    hourlyRateCents: item.hourlyRateCents ?? null,
    archivedAt: item.archivedAt ? item.archivedAt.toISOString() : null,
  }));
}

export function toGoalSummaries(goals: (Goal & { item: Item; items?: Array<{ item: Item }> })[]): GoalSummary[] {
  return goals.map((goal) => {
    const linked = goal.items?.length ? goal.items.map((entry) => entry.item) : [goal.item];
    const unique = new Map(linked.map((item) => [item.id, item]));
    const items = Array.from(unique.values());
    const primary = items[0] ?? goal.item;
    return {
    id: goal.id,
    itemId: primary.id,
    itemName: items.map((item) => item.name).join(" · "),
    itemIds: items.map((item) => item.id),
    itemNames: items.map((item) => item.name),
    name: goal.name,
    targetSeconds: goal.targetSeconds,
    periodType: goal.periodType,
    daysOfWeek: goal.daysOfWeek,
    startDate: goal.startDate.toISOString(),
    endDate: goal.endDate ? goal.endDate.toISOString() : null,
    status: goal.status,
    reminder: goal.reminder,
    color: primary.color,
    };
  });
}

export function toSessionRows(sessions: Array<{
  id: string;
  itemId: string;
  item: Item;
  startTime: Date;
  endTime: Date;
  durationSeconds: number;
  description: string | null;
  source: SessionRow["source"];
  billable?: boolean;
  hourlyRateCents?: number | null;
  billableAmountCents?: number | null;
  invoiceId?: string | null;
}>, items: Item[]): SessionRow[] {
  return sessions.map((session) => ({
    id: session.id,
    itemId: session.itemId,
    itemName: session.item.name,
    itemColor: session.item.color,
    itemPath: getAncestorPath(items, session.itemId)
      .map((item) => item.name)
      .join(" / "),
    startTime: session.startTime.toISOString(),
    endTime: session.endTime.toISOString(),
    durationSeconds: session.durationSeconds,
    description: session.description,
    source: session.source,
    billable: Boolean(session.billable),
    hourlyRateCents: session.hourlyRateCents ?? null,
    billableAmountCents: session.billableAmountCents ?? 0,
    invoiceId: session.invoiceId ?? null,
  }));
}
