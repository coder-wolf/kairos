import "server-only";

import { db } from "@/lib/db";
import { getPlanForUser } from "@/lib/billing";
import { finalizeTimer, getTimer, snapshot } from "@/lib/timer-service";
import { ensureUnassignedItem } from "@/lib/system-items";

export type DesktopError = { error: string; status: number };

function fail(error: string, status = 400): DesktopError {
  return { error, status };
}

export async function desktopMe(userId: string, workspaceId: string) {
  const [user, plan] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        timezone: true,
        weekStartsOn: true,
        weekendDays: true,
      },
    }),
    getPlanForUser(userId),
  ]);
  if (!user) return fail("Account not found.", 404);

  const workspace = await db.workspace.findUnique({
    where: { id: workspaceId },
    select: { id: true, name: true, icon: true },
  });
  if (!workspace) return fail("Workspace not found.", 404);

  return {
    user,
    workspace,
    plan: { plan: plan.plan, isPro: plan.isPro },
  };
}

export async function desktopItems(workspaceId: string) {
  const items = await db.item.findMany({
    where: { workspaceId },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      parentId: true,
      type: true,
      icon: true,
      color: true,
      isSystem: true,
      archivedAt: true,
      sortOrder: true,
    },
  });
  return { items };
}

export async function desktopTimer(userId: string) {
  return { timer: snapshot(await getTimer(userId)) };
}

export async function desktopStartTimer(
  userId: string,
  workspaceId: string,
  itemId?: string | null,
  description?: string,
) {
  const item = itemId
    ? await db.item.findFirst({
        where: { id: itemId, workspaceId, archivedAt: null, isSystem: false },
      })
    : await ensureUnassignedItem(workspaceId);
  if (!item) return fail("That project is archived or no longer exists.");

  const existing = await getTimer(userId);
  if (existing) {
    if (existing.itemId === item.id && existing.status === "RUNNING") {
      return { timer: snapshot(existing), stoppedExisting: false };
    }
    await finalizeTimer(existing);
  }

  const now = new Date();
  const timer = await db.timerState.create({
    data: {
      userId,
      itemId: item.id,
      status: "RUNNING",
      startedAt: now,
      sessionStartedAt: now,
      accumulatedSeconds: 0,
      description: description?.trim().slice(0, 280) || null,
      source: "TIMER",
    },
    include: { item: true },
  });

  return { timer: snapshot(timer), stoppedExisting: Boolean(existing) };
}

export async function desktopPauseTimer(userId: string) {
  const existing = await getTimer(userId);
  if (!existing) return { timer: null };
  if (existing.status === "PAUSED") return { timer: snapshot(existing) };

  const now = new Date();
  const accumulated = existing.accumulatedSeconds + (now.getTime() - existing.startedAt.getTime()) / 1000;
  const timer = await db.timerState.update({
    where: { id: existing.id },
    data: { status: "PAUSED", accumulatedSeconds: Math.round(accumulated), startedAt: now },
    include: { item: true },
  });
  return { timer: snapshot(timer) };
}

export async function desktopResumeTimer(userId: string) {
  const existing = await getTimer(userId);
  if (!existing) return { timer: null };
  if (existing.status === "RUNNING") return { timer: snapshot(existing) };

  const timer = await db.timerState.update({
    where: { id: existing.id },
    data: { status: "RUNNING", startedAt: new Date() },
    include: { item: true },
  });
  return { timer: snapshot(timer) };
}

export async function desktopStopTimer(userId: string) {
  const existing = await getTimer(userId);
  if (!existing) return { timer: null, session: null };
  const session = await finalizeTimer(existing);
  return { timer: null, session };
}

export async function desktopUpdateTimer(
  userId: string,
  workspaceId: string,
  input: { itemId?: string | null; description?: string },
) {
  const existing = await getTimer(userId);
  if (!existing) return fail("There is no active timer.", 404);

  let itemId = existing.itemId;
  if (input.itemId !== undefined) {
    const item = input.itemId
      ? await db.item.findFirst({
          where: { id: input.itemId, workspaceId, archivedAt: null, isSystem: false },
        })
      : await ensureUnassignedItem(workspaceId);
    if (!item) return fail("That project is archived or no longer exists.");
    itemId = item.id;
  }

  const timer = await db.timerState.update({
    where: { id: existing.id },
    data: {
      itemId,
      ...(input.description !== undefined
        ? { description: input.description.trim().slice(0, 280) || null }
        : {}),
    },
    include: { item: true },
  });
  return { timer: snapshot(timer) };
}

export async function desktopSessions(workspaceId: string, from: Date, to: Date) {
  const sessions = await db.timeSession.findMany({
    where: {
      workspaceId,
      startTime: { lt: to },
      endTime: { gt: from },
    },
    orderBy: { startTime: "asc" },
    include: { item: true },
  });

  return {
    sessions: sessions.map((session) => ({
      id: session.id,
      itemId: session.itemId,
      itemName: session.item.name,
      itemColor: session.item.color,
      itemIcon: session.item.icon,
      itemArchived: Boolean(session.item.archivedAt),
      startTime: session.startTime.toISOString(),
      endTime: session.endTime.toISOString(),
      durationSeconds: session.durationSeconds,
      description: session.description,
      source: session.source,
    })),
  };
}

export async function desktopSavePomodoro(
  userId: string,
  workspaceId: string,
  input: { itemId?: string | null; startTime: string; endTime: string; description?: string },
) {
  const plan = await getPlanForUser(userId);
  if (!plan.isPro) return fail("Pomodoro is a Pro feature.", 402);

  const start = new Date(input.startTime);
  const end = new Date(input.endTime);
  const duration = Math.round((end.getTime() - start.getTime()) / 1000);
  if (!Number.isFinite(duration) || duration < 1) return fail("That focus block was too short.");
  if (duration > 4 * 3600) return fail("Focus blocks are limited to four hours.");

  const item = input.itemId
    ? await db.item.findFirst({ where: { id: input.itemId, workspaceId } })
    : await ensureUnassignedItem(workspaceId);
  if (!item) return fail("Choose a valid project.");

  const session = await db.timeSession.create({
    data: {
      userId,
      workspaceId,
      itemId: item.id,
      startTime: start,
      endTime: end,
      durationSeconds: duration,
      description: input.description?.trim().slice(0, 280) || "Pomodoro focus",
      source: "POMODORO",
    },
  });
  return { id: session.id };
}
