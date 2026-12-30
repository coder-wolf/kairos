import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewInvoiceForm } from "@/components/invoices/new-invoice-form";
import { getAppContext, toItemOptions } from "@/lib/dal";
import { db } from "@/lib/db";
import { addDaysToKey, getDateRange, toDateKey } from "@/lib/time";

export const metadata: Metadata = { title: "Generate Invoice" };

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ item?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const { user, items } = await getAppContext();
  const tz = user.timezone;
  const now = new Date();
  const todayKey = toDateKey(now, tz);
  const monthRange = getDateRange("month", tz, user.weekStartsOn, { now });
  const defaultFrom =
    params.from && DATE_PATTERN.test(params.from)
      ? params.from
      : toDateKey(monthRange.start, tz);
  const defaultTo =
    params.to && DATE_PATTERN.test(params.to)
      ? params.to
      : toDateKey(new Date(monthRange.end.getTime() - 1), tz);
  const defaultItem = params.item && items.some((item) => item.id === params.item) ? params.item : undefined;
  const lastInvoice = await db.invoice.findFirst({
    where: { workspaceId: user.workspace.id },
    orderBy: { createdAt: "desc" },
    select: { businessName: true },
  });
  const inheritedBusinessName =
    lastInvoice?.businessName &&
    lastInvoice.businessName.trim().toLowerCase() !== user.workspace.name.trim().toLowerCase()
      ? lastInvoice.businessName
      : "";

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <header>
        <Link prefetch={false}
          href="/invoices"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to invoices
        </Link>
        <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-2">From tracked time</p>
        <h1 className="mt-1.5 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[38px]">
          Generate invoice<span className="text-primary">.</span>
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
          Pull uninvoiced billable entries into a draft invoice. You can customize every field, line item, and
          design detail right after it&apos;s generated.
        </p>
      </header>

      <NewInvoiceForm
        items={toItemOptions(items)}
        defaultItemId={defaultItem}
        defaultFrom={defaultFrom}
        defaultTo={defaultTo}
        todayKey={todayKey}
        defaultDueDate={addDaysToKey(todayKey, 14)}
        defaultBusinessName={inheritedBusinessName}
        currency={user.workspace.currency}
      />
    </div>
  );
}
