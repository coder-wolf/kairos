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
import { cn } from "@/lib/utils";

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
  if (!key) return "—";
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
  name: string;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  address?: string | null;
  taxId?: string | null;
}) {
  return (
    <div>
      <p className="text-[15px] font-extrabold tracking-[-0.02em]">{name}</p>
      <div className="mt-1.5 space-y-0.5 text-[10.5px] leading-4 opacity-75">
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
  const template = ["classic", "modern", "minimal"].includes(invoice.template)
    ? invoice.template
    : "classic";
  const accent = invoice.accentColor || "#f97316";
  const logo = invoice.logo || invoice.businessName.slice(0, 1).toUpperCase();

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
            <Pencil className="h-3.5 w-3.5" /> Customize
          </Link>
          <InvoiceStatusActions
            invoiceId={invoice.id}
            number={invoice.number}
            status={invoice.status}
          />
        </div>
      </div>

      <article className="invoice-document card overflow-hidden bg-surface text-text shadow-(--shadow-card)">
        {template === "modern" ? (
          <div
            className="flex flex-col gap-5 px-6 py-7 text-white sm:flex-row sm:items-start sm:justify-between sm:px-10 sm:py-8"
            style={{
              background: `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 72%, #111827))`,
            }}
          >
            <div className="flex items-start gap-3.5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/18 text-xl ring-1 ring-white/25">
                {logo}
              </span>
              <ContactBlock
                name={invoice.businessName}
                email={invoice.businessEmail}
                phone={invoice.businessPhone}
                website={invoice.businessWebsite}
                address={invoice.businessAddress}
                taxId={invoice.businessTaxId}
              />
            </div>
            <div className="sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] opacity-80">Invoice</p>
              <p className="mt-1 text-[25px] font-extrabold tracking-[-0.03em]">{invoice.number}</p>
              <p className="mt-1 text-[10.5px] opacity-80">
                Issued {invoiceDate(invoice.issueDate)}
              </p>
            </div>
          </div>
        ) : template === "minimal" ? (
          <div className="px-6 pb-5 pt-8 sm:px-10" style={{ borderBottom: `2px solid ${accent}` }}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border text-base"
                  style={{ borderColor: `${accent}66`, color: accent }}
                >
                  {logo}
                </span>
                <ContactBlock
                  name={invoice.businessName}
                  email={invoice.businessEmail}
                  phone={invoice.businessPhone}
                  website={invoice.businessWebsite}
                  address={invoice.businessAddress}
                  taxId={invoice.businessTaxId}
                />
              </div>
              <div className="sm:text-right">
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.28em]"
                  style={{ color: accent }}
                >
                  Invoice
                </p>
                <p className="mt-1 text-[22px] font-extrabold tracking-[-0.03em]">{invoice.number}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted">
                  Issued {invoiceDate(invoice.issueDate)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ borderTop: `6px solid ${accent}` }}>
            <div className="flex flex-col gap-5 px-6 py-7 sm:flex-row sm:items-start sm:justify-between sm:px-10">
              <div className="flex items-start gap-3.5">
                <span
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-xl text-white shadow-sm"
                  style={{ background: accent }}
                >
                  {logo}
                </span>
                <ContactBlock
                  name={invoice.businessName}
                  email={invoice.businessEmail}
                  phone={invoice.businessPhone}
                  website={invoice.businessWebsite}
                  address={invoice.businessAddress}
                  taxId={invoice.businessTaxId}
                />
              </div>
              <div className="sm:text-right">
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.22em]"
                  style={{ color: accent }}
                >
                  Invoice
                </p>
                <p className="mt-1 text-[25px] font-extrabold tracking-[-0.03em]">{invoice.number}</p>
                <p className="mt-1 text-[10.5px] text-muted">
                  Issued {invoiceDate(invoice.issueDate)}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="px-6 py-6 sm:px-10">
          <div className="grid gap-6 border-b border-border pb-6 sm:grid-cols-2">
            <div>
              <p
                className="text-[9px] font-bold uppercase tracking-[0.16em]"
                style={{ color: accent }}
              >
                Bill to
              </p>
              <div className="mt-2">
                <ContactBlock
                  name={invoice.clientName}
                  email={invoice.clientEmail}
                  phone={invoice.clientPhone}
                  address={invoice.clientAddress}
                />
              </div>
            </div>
            <div className="sm:text-right">
              <div className="inline-grid grid-cols-[auto_auto] gap-x-5 gap-y-1.5 text-left text-[11px]">
                <span className="text-muted">Issue date</span>
                <span className="font-semibold">{invoiceDate(invoice.issueDate)}</span>
                <span className="text-muted">Due date</span>
                <span className="font-semibold">{invoiceDate(invoice.dueDate)}</span>
                <span className="text-muted">Currency</span>
                <span className="font-semibold">{currency}</span>
              </div>
            </div>
          </div>

          <div className="scroll-thin mt-6 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-[11px]">
              <thead>
                <tr
                  className="border-b text-[9px] font-bold uppercase tracking-[0.12em]"
                  style={{ borderColor: `${accent}55`, color: accent }}
                >
                  <th className="py-2.5 pr-3 text-left">Date</th>
                  <th className="px-3 py-2.5 text-left">Description</th>
                  <th className="px-3 py-2.5 text-right">Qty / hrs</th>
                  <th className="px-3 py-2.5 text-right">Rate</th>
                  <th className="py-2.5 pl-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item) => (
                  <tr key={item.id} className="border-b border-border/70 last:border-b-0">
                    <td className="whitespace-nowrap py-3 pr-3 text-muted">
                      {workDateLabel(item.workDate)}
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-semibold">{item.description}</p>
                      {item.projectName ? (
                        <p className="mt-0.5 text-[9.5px] text-muted">{item.projectName}</p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">
                      {formatQuantity(item.quantity)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-muted">
                      {formatHourlyRate(item.hourlyRateCents, currency)}
                    </td>
                    <td className="whitespace-nowrap py-3 pl-3 text-right font-semibold tabular-nums">
                      {formatMoney(item.amountCents, currency)}
                    </td>
                  </tr>
                ))}
                {invoice.items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted">
                      No line items yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-end">
            <div
              className={cn(
                "w-full max-w-[300px] space-y-2 text-[11.5px]",
                template === "modern" && "rounded-xl border border-border bg-surface-2/40 p-4",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-semibold tabular-nums">
                  {formatMoney(invoice.subtotalCents, currency)}
                </span>
              </div>
              {invoice.discountCents > 0 ? (
                <div className="flex items-center justify-between">
                  <span className="text-muted">{invoice.discountLabel || "Discount"}</span>
                  <span className="font-semibold tabular-nums text-danger">
                    −{formatMoney(invoice.discountCents, currency)}
                  </span>
                </div>
              ) : null}
              {invoice.taxRateBps > 0 || invoice.taxCents > 0 ? (
                <div className="flex items-center justify-between">
                  <span className="text-muted">
                    {invoice.taxLabel || "Tax"} ({invoice.taxRateBps / 100}%)
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatMoney(invoice.taxCents, currency)}
                  </span>
                </div>
              ) : null}
              <div
                className={cn(
                  "flex items-center justify-between border-t pt-3 text-[16px] font-extrabold",
                  template === "classic" && "border-border",
                )}
                style={template === "minimal" ? { borderColor: accent } : undefined}
              >
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(invoice.totalCents, currency)}</span>
              </div>
            </div>
          </div>

          {invoice.notes || invoice.terms ? (
            <div className="mt-8 grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
              {invoice.notes ? (
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-2">Notes</p>
                  <p className="mt-1.5 whitespace-pre-line text-[10.5px] leading-5 text-muted">
                    {invoice.notes}
                  </p>
                </div>
              ) : null}
              {invoice.terms ? (
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-2">Payment terms</p>
                  <p className="mt-1.5 whitespace-pre-line text-[10.5px] leading-5 text-muted">
                    {invoice.terms}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {invoice.footer ? (
          <div
            className="border-t px-6 py-4 text-center text-[10px] font-medium text-muted sm:px-10"
            style={{ borderColor: `${accent}33` }}
          >
            {invoice.footer}
          </div>
        ) : null}
      </article>

      <div className="no-print flex items-center gap-2 text-[10.5px] text-muted-2">
        <ReceiptText className="h-3.5 w-3.5" />
        Use Print / Save PDF to export a clean copy. {invoice.sentAt ? `Sent ${invoiceDate(invoice.sentAt)}.` : ""}{" "}
        {invoice.paidAt ? `Paid ${invoiceDate(invoice.paidAt)}.` : ""}
      </div>
    </div>
  );
}
