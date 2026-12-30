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
    <div className="animate-fade-in">
      <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)] xl:items-start 2xl:grid-cols-[330px_minmax(0,1fr)]">
        <aside className="no-print space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto xl:pr-1">
          <section className="card p-4">
            <Link prefetch={false}
              href="/invoices"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Invoices
            </Link>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <h1 className="text-[24px] font-extrabold leading-tight tracking-[-0.04em]">
                {invoice.number}
              </h1>
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
              {overdue ? <Badge tone="warning">Overdue</Badge> : null}
            </div>
            <p className="mt-1 text-[11.5px] leading-5 text-muted">
              {invoice.clientName} · {formatMoney(invoice.totalCents, currency)}
              <br />
              Due {invoiceDate(invoice.dueDate)}
            </p>
            <Link prefetch={false}
              href={`/invoices/${invoice.id}/edit`}
              className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12px] font-bold text-primary-contrast transition-colors hover:bg-primary-hover"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit invoice
            </Link>
            <div className="mt-3 border-t border-border pt-3">
              <InvoiceStatusActions
                invoiceId={invoice.id}
                number={invoice.number}
                status={invoice.status}
              />
            </div>
          </section>

          <InvoiceTemplatePicker
            invoiceId={invoice.id}
            template={normalizeInvoiceTemplate(invoice.template)}
          />
        </aside>

        <div className="min-w-0">
          <div className="mb-2 hidden items-center justify-between px-1 xl:flex">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">
              A4 preview
            </p>
            <p className="text-[10px] font-medium text-muted-2">Matches the printed PDF</p>
          </div>
          <InvoiceDocument invoice={invoice} visibleBusinessName={visibleBusinessName} />
          <div className="no-print mt-4 flex items-center gap-2 text-[10.5px] text-muted-2">
            <ReceiptText className="h-3.5 w-3.5" />
            Use Print / Save PDF to export a clean copy. {invoice.sentAt ? `Sent ${invoiceDate(invoice.sentAt)}.` : ""}{" "}
            {invoice.paidAt ? `Paid ${invoiceDate(invoice.paidAt)}.` : ""}
          </div>
        </div>
      </div>
    </div>
  );
}
