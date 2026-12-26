import "server-only";

import { ItemType } from "@prisma/client";
import { db } from "@/lib/db";
import { getPlanForUser } from "@/lib/billing";
import { getSubtreeIds } from "@/lib/items";
import { FREE_ITEM_LIMIT } from "@/lib/plan";
import { elapsedSeconds, finalizeTimer, getTimer, snapshot, stopTimerForUser } from "@/lib/timer-service";
import { ensureUnassignedItem } from "@/lib/system-items";
import { ITEM_PALETTE, randomItemEmoji, trimIcon } from "@/lib/utils";
import { getBillingContext, isValidHourlyRateCents, resolveSessionBilling } from "@/lib/session-billing";

export type DesktopError = { error: string; status: number };

function fail(error: string, status = 400): DesktopError {
  return { error, status };
}

export async function desktopMe(userId: string, workspaceId: string) {
  const [billing, user, plan] = await Promise.all([
    db.billingAccount.findUnique({
      where: { userId },
      select: { provider: true, status: true, currentPeriodEnd: true },
    }),
    db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        timezone: true,
        weekStartsOn: true,
        weekendDays: true,
        timerReminderEnabled: true,
        timerReminderMinutes: true,
        timerReminderRepeatMinutes: true,
      },
    }),
    getPlanForUser(userId),
  ]);
  if (!user) return fail("Account not found.", 404);

  const workspace = await db.workspace.findUnique({
    where: { id: workspaceId },
    select: { id: true, name: true, icon: true, currency: true, defaultHourlyRateCents: true },
  });
  if (!workspace) return fail("Workspace not found.", 404);

  return {
    user,
    workspace,
    plan: {
      plan: plan.plan,
      isPro: plan.isPro,
      provider: billing?.provider ?? null,
      status: billing?.status ?? null,
      currentPeriodEnd: billing?.currentPeriodEnd?.toISOString() ?? null,
    },
  };
}

export async function desktopUpdatePreferences(
  userId: string,
  input: {
    timezone?: string;
    timerReminderEnabled?: boolean;
    timerReminderMinutes?: number;
    timerReminderRepeatMinutes?: number;
  },
) {
  const minutes = input.timerReminderMinutes;
  const repeat = input.timerReminderRepeatMinutes;
  if (minutes !== undefined && ![15, 30, 60, 90, 120, 180, 240, 480].includes(minutes)) {
    return fail("Choose a valid long-timer threshold.");
  }
  if (repeat !== undefined && ![0, 15, 30, 60, 120].includes(repeat)) {
    return fail("Choose a valid reminder repeat interval.");
  }
  let timezone: string | undefined;
  if (input.timezone !== undefined) {
    const candidate = input.timezone.trim();
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: candidate });
      timezone = candidate;
    } catch {
      return fail("That timezone is not recognized.");
    }
  }
  await db.user.update({
    where: { id: userId },
    data: {
      ...(timezone ? { timezone } : {}),
      ...(typeof input.timerReminderEnabled === "boolean"
        ? { timerReminderEnabled: input.timerReminderEnabled }
        : {}),
      ...(typeof minutes === "number" ? { timerReminderMinutes: minutes } : {}),
      ...(typeof repeat === "number" ? { timerReminderRepeatMinutes: repeat } : {}),
    },
  });
  return { ok: true, timezone };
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
      description: true,
      icon: true,
      color: true,
      isSystem: true,
      billable: true,
      hourlyRateCents: true,
      archivedAt: true,
      sortOrder: true,
    },
  });
  return { items };
}

const ITEM_SELECT = {
  id: true,
  name: true,
  parentId: true,
  type: true,
  description: true,
  icon: true,
  color: true,
  isSystem: true,
  billable: true,
  hourlyRateCents: true,
  archivedAt: true,
  sortOrder: true,
} as const;

type ItemWriteInput = {
  name?: string;
  parentId?: string | null;
  color?: string | null;
  icon?: string | null;
  description?: string | null;
  type?: string | null;
  billable?: boolean | null;
  hourlyRateCents?: number | null;
};

function validateItemBilling(input: { billable?: boolean | null; hourlyRateCents?: number | null }) {
  if (input.billable !== undefined && input.billable !== null && typeof input.billable !== "boolean") {
    return fail("Choose a valid billing mode.");
  }
  if (
    input.hourlyRateCents !== undefined &&
    input.hourlyRateCents !== null &&
    !isValidHourlyRateCents(input.hourlyRateCents)
  ) {
    return fail("Enter a valid hourly rate.");
  }
  return null;
}

function validColor(value?: string | null) {
  return value && /^#[0-9a-fA-F]{6}$/.test(value) ? value : null;
}

export async function desktopCreateItem(
  userId: string,
  workspaceId: string,
  input: ItemWriteInput,
) {
  const name = (input.name ?? "").trim();
  if (!name) return fail("Give this project a name.");
  if (name.length > 80) return fail("Keep names under 80 characters.");
  const billingError = validateItemBilling(input);
  if (billingError) return billingError;

  const plan = await getPlanForUser(userId);
  if (!plan.isPro) {
    const count = await db.item.count({
      where: { workspaceId, archivedAt: null, isSystem: false },
    });
    if (count >= FREE_ITEM_LIMIT) {
      return fail(
        `The free plan includes ${FREE_ITEM_LIMIT} active projects. Archive one or upgrade to Pro.`,
      );
    }
  }

  const parentId = input.parentId ?? null;
  if (parentId) {
    const parent = await db.item.findFirst({
      where: { id: parentId, workspaceId, archivedAt: null },
    });
    if (!parent) return fail("That parent project no longer exists.");
  }

  const siblings = await db.item.count({ where: { workspaceId, parentId } });
  const type =
    input.type && Object.values(ItemType).includes(input.type as ItemType)
      ? (input.type as ItemType)
      : null;

  const item = await db.item.create({
    data: {
      workspaceId,
      parentId,
      name,
      type,
      description: input.description?.trim().slice(0, 1000) || null,
      color: validColor(input.color) ?? ITEM_PALETTE[siblings % ITEM_PALETTE.length],
      icon: trimIcon(input.icon) || randomItemEmoji(),
      sortOrder: siblings,
      billable: input.billable ?? null,
      hourlyRateCents: input.hourlyRateCents ?? null,
    },
    select: ITEM_SELECT,
  });
  return { item };
}

export async function desktopUpdateItem(
  workspaceId: string,
  id: string,
  input: ItemWriteInput,
) {
  const existing = await db.item.findFirst({ where: { id, workspaceId } });
  if (!existing) return fail("Project not found.", 404);
  if (existing.isSystem) return fail("The system project can't be edited.");

  const name = (input.name ?? existing.name).trim();
  if (!name) return fail("Give this project a name.");
  if (name.length > 80) return fail("Keep names under 80 characters.");
  const billingError = validateItemBilling(input);
  if (billingError) return billingError;

  let parentId = existing.parentId;
  let sortOrder = existing.sortOrder;
  if (input.parentId !== undefined && (input.parentId ?? null) !== existing.parentId) {
    const nextParent = input.parentId ?? null;
    if (nextParent === id) return fail("A project can't be its own parent.");
    if (nextParent) {
      const items = await db.item.findMany({ where: { workspaceId } });
      const parent = items.find((item) => item.id === nextParent);
      if (!parent || parent.archivedAt || parent.isSystem) {
        return fail("That parent project no longer exists.");
      }
      const subtree = getSubtreeIds(items, id);
      if (subtree.has(nextParent)) {
        return fail("You can't move a project inside its own children.");
      }
    }
    parentId = nextParent;
    sortOrder = await db.item.count({ where: { workspaceId, parentId } });
  }

  const type =
    input.type === undefined
      ? existing.type
      : input.type && Object.values(ItemType).includes(input.type as ItemType)
        ? (input.type as ItemType)
        : null;

  const item = await db.item.update({
    where: { id },
    data: {
      name,
      parentId,
      sortOrder,
      type,
      description:
        input.description === undefined
          ? existing.description
          : input.description?.trim().slice(0, 1000) || null,
      color: validColor(input.color) ?? existing.color,
      icon:
        input.icon === undefined
          ? existing.icon
          : trimIcon(input.icon),
      billable: input.billable === undefined ? existing.billable : input.billable,
      hourlyRateCents:
        input.hourlyRateCents === undefined ? existing.hourlyRateCents : input.hourlyRateCents,
    },
    select: ITEM_SELECT,
  });
  return { item };
}

export async function desktopArchiveItem(userId: string, workspaceId: string, id: string) {
  const item = await db.item.findFirst({ where: { id, workspaceId } });
  if (!item) return fail("Project not found.", 404);
  if (item.isSystem) return fail("The system project can't be archived.");

  const items = await db.item.findMany({ where: { workspaceId } });
  const subtree = getSubtreeIds(items, id);
  const timer = await db.timerState.findUnique({ where: { userId } });
  if (timer && subtree.has(timer.itemId)) {
    await stopTimerForUser(userId);
  }

  const updated = await db.item.update({
    where: { id },
    data: { archivedAt: new Date() },
    select: ITEM_SELECT,
  });
  return { item: updated };
}

export async function desktopRestoreItem(userId: string, workspaceId: string, id: string) {
  const item = await db.item.findFirst({ where: { id, workspaceId } });
  if (!item) return fail("Project not found.", 404);
  if (!item.archivedAt) return { item };

  const plan = await getPlanForUser(userId);
  if (!plan.isPro) {
    const count = await db.item.count({
      where: { workspaceId, archivedAt: null, isSystem: false },
    });
    if (count >= FREE_ITEM_LIMIT) {
      return fail(
        `The free plan includes ${FREE_ITEM_LIMIT} active projects. Archive another project or upgrade to Pro.`,
      );
    }
  }

  const restored = await db.item.update({
    where: { id },
    data: { archivedAt: null },
    select: ITEM_SELECT,
  });
  return { item: restored };
}

export async function desktopTimer(userId: string) {
  return { timer: snapshot(await getTimer(userId)) };
}

export async function desktopStartTimer(
  userId: string,
  workspaceId: string,
  itemId?: string | null,
  description?: string,
  elapsedSeconds = 0,
  billable?: boolean,
) {
  const item = itemId
    ? await db.item.findFirst({
        where: { id: itemId, workspaceId, archivedAt: null, isSystem: false },
      })
    : await ensureUnassignedItem(workspaceId);
  if (!item) return fail("That project is archived or no longer exists.");
  if (billable !== undefined && typeof billable !== "boolean") {
    return fail("Choose a valid billing option.");
  }

  const offset = Math.round(elapsedSeconds);
  if (!Number.isFinite(offset) || offset < 0 || offset > 24 * 3600) {
    return fail("Enter a time under 24 hours.");
  }

  const existing = await getTimer(userId);
  if (existing) {
    if (existing.itemId === item.id && existing.status === "RUNNING") {
      return { timer: snapshot(existing), stoppedExisting: false };
    }
    await finalizeTimer(existing);
  }

  // Starting with time already on the clock simply begins that far in the past.
  const now = new Date();
  const startedAt = new Date(now.getTime() - offset * 1000);
  const billingContext = await getBillingContext(workspaceId);
  const billing = resolveSessionBilling(billingContext, item.id, 3600, { billable });
  const timer = await db.timerState.create({
    data: {
      userId,
      itemId: item.id,
      status: "RUNNING",
      startedAt,
      sessionStartedAt: startedAt,
      accumulatedSeconds: 0,
      description: description?.trim().slice(0, 280) || null,
      source: "TIMER",
      billable: billing.billable,
      hourlyRateCents: billing.hourlyRateCents,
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
    data: { status: "PAUSED", accumulatedSeconds: Math.floor(accumulated), startedAt: now },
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
  input: { itemId?: string | null; description?: string; elapsedSeconds?: number; billable?: boolean },
) {
  const existing = await getTimer(userId);
  if (!existing) return fail("There is no active timer.", 404);
  if (input.billable !== undefined && typeof input.billable !== "boolean") {
    return fail("Choose a valid billing option.");
  }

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

  const itemChanged = itemId !== existing.itemId;
  const billingUpdate: { billable?: boolean; hourlyRateCents?: number | null } = {};
  if (
    itemChanged ||
    existing.billable === null ||
    existing.hourlyRateCents === null ||
    input.billable !== undefined
  ) {
    const billingContext = await getBillingContext(workspaceId);
    const billing = resolveSessionBilling(billingContext, itemId, 3600, {
      billable: input.billable ?? existing.billable ?? undefined,
      hourlyRateCents: itemChanged ? undefined : (existing.hourlyRateCents ?? undefined),
    });
    billingUpdate.billable = billing.billable;
    billingUpdate.hourlyRateCents = billing.hourlyRateCents;
  }

  // Rewriting the elapsed time slides the whole entry, so the start the user
  // sees on the timer is the start the finished session will carry.
  let correction: {
    accumulatedSeconds: number;
    startedAt: Date;
    sessionStartedAt: Date;
  } | null = null;
  if (input.elapsedSeconds !== undefined) {
    const target = Math.round(input.elapsedSeconds);
    if (!Number.isFinite(target) || target < 0 || target > 24 * 3600) {
      return fail("Enter an elapsed time under 24 hours.");
    }
    const now = new Date();
    const deltaMs = (target - elapsedSeconds(existing, now)) * 1000;
    let accumulated = existing.accumulatedSeconds;
    let startedAt = new Date(existing.startedAt.getTime() - deltaMs);
    let sessionStartedAt = new Date(existing.sessionStartedAt.getTime() - deltaMs);

    if (existing.status === "RUNNING") {
      if (startedAt.getTime() > now.getTime()) {
        // Asked for less than the time already banked from paused segments.
        accumulated = target;
        startedAt = now;
        sessionStartedAt = new Date(now.getTime() - target * 1000);
      }
    } else {
      accumulated = target;
    }
    if (sessionStartedAt.getTime() > now.getTime()) {
      sessionStartedAt = new Date(now.getTime() - target * 1000);
    }
    correction = {
      accumulatedSeconds: Math.max(0, Math.round(accumulated)),
      startedAt,
      sessionStartedAt,
    };
  }

  const timer = await db.timerState.update({
    where: { id: existing.id },
    data: {
      itemId,
      ...billingUpdate,
      ...(correction ?? {}),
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
      billable: session.billable,
      hourlyRateCents: session.hourlyRateCents,
      billableAmountCents: session.billableAmountCents ?? 0,
    })),
  };
}

export async function desktopSavePomodoro(
  userId: string,
  workspaceId: string,
  input: { itemId?: string | null; startTime: string; endTime: string; description?: string; billable?: boolean },
) {
  const plan = await getPlanForUser(userId);
  if (!plan.isPro) return fail("Pomodoro is a Pro feature.", 402);
  if (input.billable !== undefined && typeof input.billable !== "boolean") {
    return fail("Choose a valid billing option.");
  }

  const start = new Date(input.startTime);
  const end = new Date(input.endTime);
  const duration = Math.round((end.getTime() - start.getTime()) / 1000);
  if (!Number.isFinite(duration) || duration < 1) return fail("That focus block was too short.");
  if (duration > 4 * 3600) return fail("Focus blocks are limited to four hours.");

  const item = input.itemId
    ? await db.item.findFirst({ where: { id: input.itemId, workspaceId } })
    : await ensureUnassignedItem(workspaceId);
  if (!item) return fail("Choose a valid project.");

  const billingContext = await getBillingContext(workspaceId);
  const billing = resolveSessionBilling(billingContext, item.id, duration, { billable: input.billable });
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
      ...billing,
    },
  });
  return { id: session.id };
}

function parseDesktopRange(startTime: string, endTime: string) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }
  const durationSeconds = Math.round((end.getTime() - start.getTime()) / 1000);
  if (!Number.isFinite(durationSeconds) || durationSeconds < 1) return null;
  if (durationSeconds > 24 * 3600) return null;
  return { start, end, durationSeconds };
}

async function resolveDesktopItem(
  workspaceId: string,
  itemId: string | null | undefined,
  currentItemId?: string,
) {
  if (itemId === undefined) {
    return currentItemId
      ? db.item.findFirst({ where: { id: currentItemId, workspaceId } })
      : ensureUnassignedItem(workspaceId);
  }
  if (!itemId) return ensureUnassignedItem(workspaceId);
  return db.item.findFirst({ where: { id: itemId, workspaceId } });
}

export async function desktopCreateSession(
  userId: string,
  workspaceId: string,
  input: {
    itemId?: string | null;
    startTime: string;
    endTime: string;
    description?: string;
    billable?: boolean;
    hourlyRateCents?: number | null;
  },
) {
  const range = parseDesktopRange(input.startTime, input.endTime);
  if (!range) return fail("That entry's time range is invalid.");
  if (input.billable !== undefined && typeof input.billable !== "boolean") {
    return fail("Choose a valid billing option.");
  }
  if (
    input.hourlyRateCents !== undefined &&
    input.hourlyRateCents !== null &&
    !isValidHourlyRateCents(input.hourlyRateCents)
  ) {
    return fail("Enter a valid hourly rate.");
  }

  const item = await resolveDesktopItem(workspaceId, input.itemId);
  if (!item) return fail("That project no longer exists.");

  const billingContext = await getBillingContext(workspaceId);
  const billing = resolveSessionBilling(billingContext, item.id, range.durationSeconds, {
    billable: input.billable,
    hourlyRateCents: input.hourlyRateCents,
  });
  const session = await db.timeSession.create({
    data: {
      userId,
      workspaceId,
      itemId: item.id,
      startTime: range.start,
      endTime: range.end,
      durationSeconds: range.durationSeconds,
      description: input.description?.trim().slice(0, 280) || null,
      source: "MANUAL",
      ...billing,
    },
  });
  return { id: session.id };
}

export async function desktopUpdateSession(
  userId: string,
  workspaceId: string,
  id: string,
  input: {
    itemId?: string | null;
    startTime?: string;
    endTime?: string;
    description?: string;
    billable?: boolean;
    hourlyRateCents?: number | null;
  },
) {
  const existing = await db.timeSession.findFirst({ where: { id, workspaceId } });
  if (!existing) return fail("That entry no longer exists.", 404);
  if (existing.invoiceId) {
    return fail("This entry is attached to an invoice. Delete the invoice to release it first.", 409);
  }
  if (input.billable !== undefined && typeof input.billable !== "boolean") {
    return fail("Choose a valid billing option.");
  }
  if (
    input.hourlyRateCents !== undefined &&
    input.hourlyRateCents !== null &&
    !isValidHourlyRateCents(input.hourlyRateCents)
  ) {
    return fail("Enter a valid hourly rate.");
  }

  const startTime = input.startTime ?? existing.startTime.toISOString();
  const endTime = input.endTime ?? existing.endTime.toISOString();
  const range = parseDesktopRange(startTime, endTime);
  if (!range) return fail("That entry's time range is invalid.");

  const item = await resolveDesktopItem(workspaceId, input.itemId, existing.itemId);
  if (!item) return fail("That project no longer exists.");

  const billingContext = await getBillingContext(workspaceId);
  const billing = resolveSessionBilling(
    billingContext,
    item.id,
    range.durationSeconds,
    { billable: input.billable, hourlyRateCents: input.hourlyRateCents },
    { billable: existing.billable, hourlyRateCents: existing.hourlyRateCents },
  );
  const session = await db.timeSession.update({
    where: { id: existing.id },
    data: {
      itemId: item.id,
      startTime: range.start,
      endTime: range.end,
      durationSeconds: range.durationSeconds,
      ...billing,
      ...(input.description !== undefined
        ? { description: input.description.trim().slice(0, 280) || null }
        : {}),
    },
  });
  return { id: session.id };
}

export async function desktopDeleteSession(workspaceId: string, id: string) {
  const existing = await db.timeSession.findFirst({ where: { id, workspaceId } });
  if (!existing) return fail("That entry no longer exists.", 404);
  if (existing.invoiceId) {
    return fail("This entry is attached to an invoice. Delete the invoice to release it first.", 409);
  }
  await db.timeSession.delete({ where: { id } });
  return { ok: true };
}
