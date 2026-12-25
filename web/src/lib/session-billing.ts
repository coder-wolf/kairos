import "server-only";

import { db } from "./db";
import {
  calculateBillableAmount,
  MAX_HOURLY_RATE_CENTS,
  resolveItemBilling,
  type BillingItem,
  type WorkspaceBilling,
} from "./billing-rates";

export type BillingContext = WorkspaceBilling & { items: BillingItem[] };

export type BillingOverrides = {
  billable?: boolean;
  hourlyRateCents?: number | null;
};

export type SessionBillingSnapshot = {
  billable: boolean;
  hourlyRateCents: number | null;
  billableAmountCents: number;
};

export async function getBillingContext(workspaceId: string): Promise<BillingContext> {
  const [workspace, items] = await Promise.all([
    db.workspace.findUnique({
      where: { id: workspaceId },
      select: { currency: true, defaultHourlyRateCents: true },
    }),
    db.item.findMany({
      where: { workspaceId },
      select: { id: true, parentId: true, billable: true, hourlyRateCents: true },
    }),
  ]);

  return {
    currency: workspace?.currency ?? "USD",
    defaultHourlyRateCents: workspace?.defaultHourlyRateCents ?? null,
    items,
  };
}

export function isValidHourlyRateCents(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= MAX_HOURLY_RATE_CENTS
  );
}

/**
 * Build the immutable billing snapshot stored on a session. Explicit overrides
 * win; when editing, an omitted override preserves the previous snapshot;
 * otherwise the project's inherited billing rules apply.
 */
export function resolveSessionBilling(
  context: BillingContext,
  itemId: string,
  durationSeconds: number,
  overrides: BillingOverrides = {},
  previous?: { billable: boolean; hourlyRateCents: number | null } | null,
): SessionBillingSnapshot {
  const defaults = resolveItemBilling(context.items, itemId, context);
  const billable = overrides.billable ?? previous?.billable ?? defaults.billable;
  const hourlyRateCents =
    overrides.hourlyRateCents !== undefined
      ? (overrides.hourlyRateCents ?? defaults.hourlyRateCents)
      : previous
        ? previous.hourlyRateCents
        : defaults.hourlyRateCents;

  return {
    billable,
    hourlyRateCents: hourlyRateCents ?? null,
    billableAmountCents: calculateBillableAmount(durationSeconds, hourlyRateCents, billable),
  };
}
