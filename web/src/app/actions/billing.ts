"use server";

import { redirect } from "next/navigation";
import { getAppUrl } from "@/lib/app-url";
import { requireWorkspace, revalidateApp } from "@/lib/authz";
import { getBillingAccount, getPlanForUser } from "@/lib/billing";
import { isBillingEntitled } from "@/lib/plan";
import { db } from "@/lib/db";
import {
  createPolarPortalUrl,
  getPolarClient,
  polarConfigured,
  polarExternalProductForInterval,
  polarSubscriptionBilling,
} from "@/lib/polar";

export async function startCheckout(formData: FormData) {
  const interval = formData.get("interval") === "yearly" ? "yearly" : "monthly";
  const { user, workspace } = await requireWorkspace();

  const plan = await getPlanForUser(user.id);
  if (plan.isPro) redirect("/billing");

  if (!polarConfigured()) {
    redirect("/billing?error=not_configured");
  }

  const origin = await getAppUrl();
  let checkoutUrl: string | null = null;
  try {
    const checkout = await getPolarClient().checkouts.create({
      external_products: [polarExternalProductForInterval(interval)],
      external_customer_id: user.id,
      customer_email: user.email,
      customer_name: user.name,
      success_url: `${origin}/success?checkout_id={CHECKOUT_ID}`,
      return_url: `${origin}/return`,
      metadata: {
        user_id: user.id,
        workspace_id: workspace.id,
        interval,
        source: "kairos",
      },
    });
    checkoutUrl = checkout.url ?? null;
  } catch (error) {
    console.error("Polar checkout error", error);
  }

  if (!checkoutUrl || !/^https?:\/\//.test(checkoutUrl)) {
    redirect("/billing?error=checkout_failed");
  }
  redirect(checkoutUrl);
}

export async function cancelSubscription() {
  const { user } = await requireWorkspace();
  const account = await getBillingAccount(user.id);

  if (!account) {
    return { ok: false, error: "There is no active plan to cancel." };
  }
  if (account.status === "cancelled") {
    return { ok: true, message: "Your plan is already cancelled." };
  }
  if (!isBillingEntitled(account)) {
    return { ok: false, error: "There is no active plan to cancel." };
  }
  if (account.provider === "manual") {
    await db.billingAccount.update({
      where: { userId: user.id },
      data: {
        status: "cancelled",
        plan: "free",
        endsAt: null,
        currentPeriodEnd: null,
        renewsAt: null,
      },
    });
    revalidateApp();
    return { ok: true, message: "Plan cancelled. Your account is now on the Free plan." };
  }
  if (account.provider === "demo") {
    const periodEnd = account.endsAt ?? account.currentPeriodEnd ?? account.renewsAt ?? null;
    const endsAt = periodEnd ?? new Date();
    const plan = isBillingEntitled({
      status: "cancelled",
      endsAt,
      currentPeriodEnd: periodEnd,
      renewsAt: null,
    })
      ? "pro"
      : "free";
    await db.billingAccount.update({
      where: { userId: user.id },
      data: {
        status: "cancelled",
        plan,
        endsAt,
        currentPeriodEnd: periodEnd,
        renewsAt: null,
      },
    });
    revalidateApp();
    return {
      ok: true,
      message: periodEnd
        ? "Plan cancelled. Your Pro access continues until the end of the current period."
        : "Plan cancelled.",
    };
  }
  if (account.provider === "google_play") {
    return {
      ok: false,
      error:
        "This subscription is managed by Google Play. Cancel or change it in Google Play → Subscriptions.",
    };
  }
  if (account.provider !== "polar") {
    return {
      ok: false,
      error: "This subscription isn't managed through Polar. Please contact support.",
    };
  }
  if (!account.subscriptionId) {
    return { ok: false, error: "No active subscription was found for this account." };
  }

  try {
    const subscription = await getPolarClient().subscriptions.update(account.subscriptionId, {
      cancel_at_period_end: true,
    });
    const update = polarSubscriptionBilling(subscription);
    await db.billingAccount.update({
      where: { userId: user.id },
      data: update,
    });
    revalidateApp();
    return {
      ok: true,
      message: "Subscription cancelled. Your Pro access continues until the end of the current billing period.",
    };
  } catch (error) {
    console.error("Polar cancellation error", error);
    return { ok: false, error: "Polar couldn't cancel this subscription. Please try again." };
  }
}

export async function openBillingPortal() {
  const { user } = await requireWorkspace();
  const account = await getBillingAccount(user.id);
  if (!account) redirect("/billing?error=portal_unavailable");
  if (account.provider === "polar") {
    const origin = await getAppUrl();
    const url = await createPolarPortalUrl(user.id, `${origin}/billing`).catch(() => null);
    if (url?.startsWith("https://")) redirect(url);
  }
  redirect("/billing?error=portal_unavailable");
}
