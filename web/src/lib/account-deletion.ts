import "server-only";

import { db } from "./db";
import { getPolarClient, polarConfigured } from "./polar";

/**
 * Permanently delete a Kairos account and everything attached to it.
 *
 * Every user-owned table cascades from `User` in prisma/schema.prisma
 * (workspace, items, goals, sessions, timer state, auth tokens, desktop
 * tokens and handoffs, and the local billing row), so deleting the user
 * row removes all Kairos-held data in one statement. Polar, as merchant
 * of record, keeps its own billing and tax records.
 *
 * An active Polar subscription is cancelled at period end first so the
 * user is not renewed after their account is gone. A Polar failure must
 * not block deletion (the user is leaving); it is logged for follow-up.
 * Callers must re-authenticate before calling this (password on the web,
 * device token from a signed-in client) — it performs no auth itself.
 */
export async function deleteAccountForUser(userId: string): Promise<void> {
  const billing = await db.billingAccount.findUnique({
    where: { userId },
    select: { provider: true, subscriptionId: true, status: true },
  });

  if (
    billing?.provider === "polar" &&
    billing.subscriptionId &&
    billing.status !== "cancelled" &&
    polarConfigured()
  ) {
    try {
      await getPolarClient().subscriptions.update(billing.subscriptionId, {
        cancel_at_period_end: true,
      });
    } catch (error) {
      console.error("Polar cancellation during account deletion failed", error);
    }
  }

  await db.user.delete({ where: { id: userId } });
}
