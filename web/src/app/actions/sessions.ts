"use server";

import { fromZonedTime } from "date-fns-tz";
import type { ActionResult, SessionInput } from "@/lib/action-types";
import { requireWorkspace, revalidateApp } from "@/lib/authz";
import { db } from "@/lib/db";
import { UNASSIGNED_ITEM_ID } from "@/lib/action-types";
import { ensureUnassignedItem } from "@/lib/system-items";
import { getPlanForUser } from "@/lib/billing";
import { getBillingContext, isValidHourlyRateCents, resolveSessionBilling } from "@/lib/session-billing";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

class SessionInputError extends Error {}

function validateBillingInput(input: SessionInput) {
  if (input.billable !== undefined && typeof input.billable !== "boolean") {
    return "Choose a valid billing option.";
  }
  if (
    input.hourlyRateCents !== undefined &&
    input.hourlyRateCents !== null &&
    !isValidHourlyRateCents(input.hourlyRateCents)
  ) {
    return "Enter a valid hourly rate.";
  }
  return null;
}

function isValidTimezone(value: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/**
 * The calendar can render in a different timezone than the one saved on the
 * account (for example right after travel or when the URL carries a tz). The
 * typed date and time therefore have to be interpreted in the same timezone
 * the user dragged in, otherwise the entry lands at a shifted hour.
 */
function resolveSessionTimezone(input: SessionInput, fallback: string) {
  return input.timezone && isValidTimezone(input.timezone) ? input.timezone : fallback;
}

function parseSessionTimes(input: SessionInput, timezone: string) {
  if (!DATE_PATTERN.test(input.date)) {
    throw new SessionInputError("Choose a valid date.");
  }
  const durationSeconds = Math.round(Number(input.durationMinutes) * 60);
  if (!Number.isFinite(durationSeconds) || durationSeconds < 1) {
    throw new SessionInputError("Duration must be at least 1 second.");
  }
  if (durationSeconds > 24 * 60 * 60) {
    throw new SessionInputError("A single entry can't be longer than 24 hours.");
  }

  let time = "12:00";
  if (input.startTime) {
    if (!TIME_PATTERN.test(input.startTime)) throw new SessionInputError("Enter a valid start time.");
    time = input.startTime;
  }

  const startTime = fromZonedTime(`${input.date} ${time}:00`, timezone);
  const endTime = new Date(startTime.getTime() + durationSeconds * 1000);

  return { startTime, endTime, durationSeconds };
}

export async function createSession(input: SessionInput): Promise<ActionResult> {
  const { user, workspace } = await requireWorkspace();

  const item =
    input.itemId === UNASSIGNED_ITEM_ID
      ? await ensureUnassignedItem(workspace.id)
      : await db.item.findFirst({
          where: { id: input.itemId, workspaceId: workspace.id },
        });
  if (!item) return { ok: false, error: "Pick an item to track time against." };

  const billingError = validateBillingInput(input);
  if (billingError) return { ok: false, error: billingError };

  try {
    const times = parseSessionTimes(input, resolveSessionTimezone(input, user.timezone));
    const billingContext = await getBillingContext(workspace.id);
    const billing = resolveSessionBilling(billingContext, item.id, times.durationSeconds, {
      billable: input.billable,
      hourlyRateCents: input.hourlyRateCents,
    });
    const session = await db.timeSession.create({
      data: {
        userId: user.id,
        workspaceId: workspace.id,
        itemId: item.id,
        startTime: times.startTime,
        endTime: times.endTime,
        durationSeconds: times.durationSeconds,
        description: input.description?.trim().slice(0, 280) || null,
        source: "MANUAL",
        ...billing,
      },
    });

    revalidateApp();
    return { ok: true, id: session.id };
  } catch (error) {
    return { ok: false, error: error instanceof SessionInputError ? error.message : "Could not save this entry." };
  }
}

export async function updateSession(input: SessionInput): Promise<ActionResult> {
  const { user, workspace } = await requireWorkspace();
  if (!input.id) return { ok: false, error: "Missing entry." };

  const existing = await db.timeSession.findFirst({
    where: { id: input.id, workspaceId: workspace.id },
  });
  if (!existing) return { ok: false, error: "Entry not found." };
  if (existing.invoiceId) {
    return {
      ok: false,
      error: "This entry is attached to an invoice. Delete the invoice to release it before editing.",
    };
  }

  const item =
    input.itemId === UNASSIGNED_ITEM_ID
      ? await ensureUnassignedItem(workspace.id)
      : await db.item.findFirst({
          where: { id: input.itemId, workspaceId: workspace.id },
        });
  if (!item) return { ok: false, error: "Pick a valid item." };

  const billingError = validateBillingInput(input);
  if (billingError) return { ok: false, error: billingError };

  try {
    const times = parseSessionTimes(input, resolveSessionTimezone(input, user.timezone));
    const billingContext = await getBillingContext(workspace.id);
    const billing = resolveSessionBilling(
      billingContext,
      item.id,
      times.durationSeconds,
      { billable: input.billable, hourlyRateCents: input.hourlyRateCents },
      { billable: existing.billable, hourlyRateCents: existing.hourlyRateCents },
    );
    await db.timeSession.update({
      where: { id: existing.id },
      data: {
        itemId: item.id,
        startTime: times.startTime,
        endTime: times.endTime,
        durationSeconds: times.durationSeconds,
        description: input.description?.trim().slice(0, 280) || null,
        ...billing,
      },
    });

    revalidateApp();
    return { ok: true, id: existing.id };
  } catch (error) {
    return { ok: false, error: error instanceof SessionInputError ? error.message : "Could not update this entry." };
  }
}

export async function createPomodoroSession(input: {
  itemId: string | null;
  startTime: string;
  endTime: string;
  description?: string;
}): Promise<ActionResult> {
  const { user, workspace } = await requireWorkspace();

  const plan = await getPlanForUser(user.id);
  if (!plan.isPro) return { ok: false, error: "Pomodoro sessions are a Pro feature." };

  const item = input.itemId
    ? await db.item.findFirst({
        where: { id: input.itemId, workspaceId: workspace.id },
      })
    : await ensureUnassignedItem(workspace.id);
  if (!item) return { ok: false, error: "Pick an item for this pomodoro." };

  const startTime = new Date(input.startTime);
  const endTime = new Date(input.endTime);
  const durationSeconds = Math.round((endTime.getTime() - startTime.getTime()) / 1000);

  if (!Number.isFinite(durationSeconds) || durationSeconds < 1) {
    return { ok: false, error: "That focus block was too short to save." };
  }
  if (durationSeconds > 4 * 3600) {
    return { ok: false, error: "Focus blocks are limited to four hours." };
  }

  // Two tabs can finish the same phase at once; keep the log idempotent.
  const duplicate = await db.timeSession.findFirst({
    where: {
      workspaceId: workspace.id,
      source: "POMODORO",
      itemId: item.id,
      startTime,
      endTime,
    },
    select: { id: true },
  });
  if (duplicate) return { ok: true, id: duplicate.id };

  const billingContext = await getBillingContext(workspace.id);
  const billing = resolveSessionBilling(billingContext, item.id, durationSeconds);
  const session = await db.timeSession.create({
    data: {
      userId: user.id,
      workspaceId: workspace.id,
      itemId: item.id,
      startTime,
      endTime,
      durationSeconds,
      description: input.description?.trim().slice(0, 280) || "Pomodoro focus",
      source: "POMODORO",
      ...billing,
    },
  });

  revalidateApp();
  return { ok: true, id: session.id };
}

export async function deleteSession(id: string): Promise<ActionResult> {
  const { workspace } = await requireWorkspace();
  const existing = await db.timeSession.findFirst({
    where: { id, workspaceId: workspace.id },
  });
  if (!existing) return { ok: false, error: "Entry not found." };
  if (existing.invoiceId) {
    return {
      ok: false,
      error: "This entry is attached to an invoice. Delete the invoice to release it first.",
    };
  }

  await db.timeSession.delete({ where: { id } });
  revalidateApp();
  return { ok: true, id };
}
