import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, ReceiptText } from "lucide-react";
import { InvoiceDocument } from "@/components/invoices/invoice-document";
import { InvoiceStatusActions } from "@/components/invoices/invoice-status-actions";
import { InvoiceTemplatePicker } from "@/components/invoices/invoice-template-picker";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/billing-rates";
import { getAppContext } from "@/lib/dal";
import { db } from "@/lib/db";
import { normalizeInvoiceTemplate } from "@/lib/invoice-templates";
import { toDateKey } from "@/lib/time";

export const metadata: Metadata = { title: "Invoice" };

const STATUS_META = {
  DRAFT: { label: "Draft", tone: "neutral" as const },
  SENT: { label: "Sent", tone: "info" as const },
  PAID: { label: "Paid", tone: "success" as const },
};

function invoiceDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await getAppContext();
  const invoice = await db.invoice.findFirst({
    where: { id, workspaceId: user.workspace.id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });
  if (!invoice) notFound();

  const currency = invoice.currency;
  const statusMeta = STATUS_META[invoice.status];
  const todayKey = toDateKey(new Date(), user.timezone);
  const overdue =
    invoice.status !== "PAID" && invoice.dueDate.toISOString().slice(0, 10) < todayKey;
  const visibleBusinessName =
    invoice.businessName.trim().toLowerCase() === user.workspace.name.trim().toLowerCase()
      ? ""
      : invoice.businessName;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="no-print flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link
            href="/invoices"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Invoices
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.04em] md:text-[32px]">
              {invoice.number}
            </h1>
            <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
            {overdue ? <Badge tone="warning">Overdue</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-muted">
            {invoice.clientName} · {formatMoney(invoice.totalCents, currency)} · due {invoiceDate(invoice.dueDate)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/invoices/${invoice.id}/edit`}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-[12px] font-semibold text-text transition-colors hover:bg-surface-2"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit invoice
          </Link>
          <InvoiceStatusActions
            invoiceId={invoice.id}
            number={invoice.number}
            status={invoice.status}
          />
        </div>
      </div>

      <InvoiceTemplatePicker
        invoiceId={invoice.id}
        template={normalizeInvoiceTemplate(invoice.template)}
      />

      <InvoiceDocument invoice={invoice} visibleBusinessName={visibleBusinessName} />

      <div className="no-print flex items-center gap-2 text-[10.5px] text-muted-2">
        <ReceiptText className="h-3.5 w-3.5" />
        Use Print / Save PDF to export a clean copy. {invoice.sentAt ? `Sent ${invoiceDate(invoice.sentAt)}.` : ""}{" "}
        {invoice.paidAt ? `Paid ${invoiceDate(invoice.paidAt)}.` : ""}
      </div>
    </div>
  );
}
