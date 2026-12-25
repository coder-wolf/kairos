import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, ReceiptText } from "lucide-react";
import { InvoiceStatusActions } from "@/components/invoices/invoice-status-actions";
import { Badge } from "@/components/ui/badge";
import { formatHourlyRate, formatMoney } from "@/lib/billing-rates";
import { getAppContext } from "@/lib/dal";
import { db } from "@/lib/db";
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

function workDateLabel(key: string | null) {
  if (!key) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${key}T12:00:00.000Z`));
}

function formatQuantity(quantity: number) {
  if (Number.isInteger(quantity)) return String(quantity);
  return quantity.toFixed(2).replace(/\.?0+$/, "");
}

function ContactBlock({
  name,
  email,
  phone,
  website,
  address,
  taxId,
}: {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  address?: string | null;
  taxId?: string | null;
}) {
  const hasDetails = Boolean(name || email || phone || website || address || taxId);
  if (!hasDetails) return null;
  return (
    <div>
      {name ? <p className="text-[15px] font-bold tracking-[-0.01em] text-neutral-900">{name}</p> : null}
      <div className="mt-1.5 space-y-0.5 text-[10.5px] leading-4 text-neutral-600">
        {address ? <p className="whitespace-pre-line">{address}</p> : null}
        {email ? <p>{email}</p> : null}
        {phone ? <p>{phone}</p> : null}
        {website ? <p>{website}</p> : null}
        {taxId ? <p>Tax / ID: {taxId}</p> : null}
      </div>
    </div>
  );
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
  const hasBusinessDetails = Boolean(
    visibleBusinessName ||
      invoice.businessEmail ||
      invoice.businessPhone ||
      invoice.businessWebsite ||
      invoice.businessAddress ||
      invoice.businessTaxId,
  );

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
          <InvoiceStatusActions invoiceId={invoice.id} number={invoice.number} status={invoice.status} />
        </div>
      </div>

      <article className="invoice-document overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-(--shadow-card)">
        <div className="px-6 pb-8 pt-8 sm:px-10 sm:pt-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3.5">
              {invoice.logo ? (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-neutral-200 bg-neutral-50 text-[15px] font-bold text-neutral-700">
                  {invoice.logo}
                </span>
              ) : null}
              {hasBusinessDetails ? (
                <ContactBlock
                  name={visibleBusinessName}
                  email={invoice.businessEmail}
                  phone={invoice.businessPhone}
                  website={invoice.businessWebsite}
                  address={invoice.businessAddress}
                  taxId={invoice.businessTaxId}
                />
              ) : null}
            </div>
            <div className="sm:text-right">
              <p className="text-[24px] font-bold tracking-[-0.02em] text-neutral-900">INVOICE</p>
              <p className="mt-1.5 text-[10.5px] text-neutral-500">Invoice number</p>
              <p className="text-[12px] font-semibold text-neutral-900">{invoice.number}</p>
            </div>
          </div>

          <div className="mt-8 border-t border-neutral-200 pt-6">
            <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-500">Bill to</p>
                <div className="mt-2">
                  <ContactBlock
                    name={invoice.clientName}
                    email={invoice.clientEmail}
                    phone={invoice.clientPhone}
                    address={invoice.clientAddress}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-[11px]">
                <div>
                  <p className="text-neutral-500">Invoice date</p>
                  <p className="mt-0.5 font-semibold text-neutral-900">{invoiceDate(invoice.issueDate)}</p>
                </div>
                <div>
                  <p className="text-neutral-500">Due date</p>
                  <p className="mt-0.5 font-semibold text-neutral-900">{invoiceDate(invoice.dueDate)}</p>
                </div>
                {invoice.projectName ? (
                  <div className="col-span-2">
                    <p className="text-neutral-500">Project</p>
                    <p className="mt-0.5 font-semibold text-neutral-900">{invoice.projectName}</p>
                  </div>
                ) : null}
                <div>
                  <p className="text-neutral-500">Currency</p>
                  <p className="mt-0.5 font-semibold text-neutral-900">{currency}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="scroll-thin mt-8 overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-[11px]">
              <thead>
                <tr className="border-y border-neutral-200 bg-neutral-50 text-[9px] font-bold uppercase tracking-[0.08em] text-neutral-500">
                  <th className="px-3 py-2.5 text-left first:pl-2">Description</th>
                  <th className="w-[90px] px-3 py-2.5 text-right">Qty / hrs</th>
                  <th className="w-[110px] px-3 py-2.5 text-right">Rate</th>
                  <th className="w-[120px] py-2.5 pl-3 pr-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item) => {
                  const meta = [
                    item.projectName,
                    item.workDate ? workDateLabel(item.workDate) : null,
                  ].filter(Boolean);
                  return (
                    <tr key={item.id} className="border-b border-neutral-200 last:border-b-0">
                      <td className="px-3 py-3.5 pl-2 align-top">
                        <p className="font-semibold text-neutral-900">{item.description}</p>
                        {meta.length > 0 ? (
                          <p className="mt-0.5 text-[10px] text-neutral-500">{meta.join(" · ")}</p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right align-top tabular-nums text-neutral-700">
                        {formatQuantity(item.quantity)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right align-top tabular-nums text-neutral-600">
                        {formatHourlyRate(item.hourlyRateCents, currency)}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pl-3 pr-2 text-right align-top font-semibold tabular-nums text-neutral-900">
                        {formatMoney(item.amountCents, currency)}
                      </td>
                    </tr>
                  );
                })}
                {invoice.items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-neutral-500">
                      No line items yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-[290px] space-y-2 text-[11.5px]">
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Subtotal</span>
                <span className="font-semibold tabular-nums text-neutral-900">
                  {formatMoney(invoice.subtotalCents, currency)}
                </span>
              </div>
              {invoice.discountCents > 0 ? (
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">{invoice.discountLabel || "Discount"}</span>
                  <span className="font-semibold tabular-nums text-neutral-900">
                    −{formatMoney(invoice.discountCents, currency)}
                  </span>
                </div>
              ) : null}
              {invoice.taxRateBps > 0 || invoice.taxCents > 0 ? (
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">
                    {invoice.taxLabel || "Tax"} ({invoice.taxRateBps / 100}%)
                  </span>
                  <span className="font-semibold tabular-nums text-neutral-900">
                    {formatMoney(invoice.taxCents, currency)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-neutral-200 pt-2.5 text-[17px] font-bold text-neutral-900">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(invoice.totalCents, currency)}</span>
              </div>
            </div>
          </div>

          {invoice.notes || invoice.terms ? (
            <div className="mt-8 grid gap-5 border-t border-neutral-200 pt-6 sm:grid-cols-2">
              {invoice.notes ? (
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-500">Notes</p>
                  <p className="mt-1.5 whitespace-pre-line text-[10.5px] leading-5 text-neutral-600">
                    {invoice.notes}
                  </p>
                </div>
              ) : null}
              {invoice.terms ? (
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-500">Payment terms</p>
                  <p className="mt-1.5 whitespace-pre-line text-[10.5px] leading-5 text-neutral-600">
                    {invoice.terms}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          {invoice.footer ? (
            <p className="mt-8 border-t border-neutral-200 pt-4 text-center text-[10px] font-medium text-neutral-500">
              {invoice.footer}
            </p>
          ) : null}
        </div>
      </article>

      <div className="no-print flex items-center gap-2 text-[10.5px] text-muted-2">
        <ReceiptText className="h-3.5 w-3.5" />
        Use Print / Save PDF to export a clean copy. {invoice.sentAt ? `Sent ${invoiceDate(invoice.sentAt)}.` : ""}{" "}
        {invoice.paidAt ? `Paid ${invoiceDate(invoice.paidAt)}.` : ""}
      </div>
    </div>
  );
}
