import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Plus,
  ReceiptText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/billing-rates";
import { getAppContext } from "@/lib/dal";
import { db } from "@/lib/db";
import { toDateKey } from "@/lib/time";
import { cn, pluralize } from "@/lib/utils";

export const metadata: Metadata = { title: "Invoices" };

type InvoiceFilter = "all" | "draft" | "sent" | "paid";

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

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const { user } = await getAppContext();
  const todayKey = toDateKey(new Date(), user.timezone);
  const filter: InvoiceFilter =
    params.status === "draft" || params.status === "sent" || params.status === "paid"
      ? params.status
      : "all";

  const invoices = await db.invoice.findMany({
    where: { workspaceId: user.workspace.id },
    orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
    include: { _count: { select: { items: true } } },
  });

  const filtered =
    filter === "all"
      ? invoices
      : invoices.filter((invoice) => invoice.status === filter.toUpperCase());

  const outstandingCents = invoices
    .filter((invoice) => invoice.status === "SENT")
    .reduce((acc, invoice) => acc + invoice.totalCents, 0);
  const draftCents = invoices
    .filter((invoice) => invoice.status === "DRAFT")
    .reduce((acc, invoice) => acc + invoice.totalCents, 0);
  const paidCents = invoices
    .filter((invoice) => invoice.status === "PAID")
    .reduce((acc, invoice) => acc + invoice.totalCents, 0);
  const currency = user.workspace.currency;

  const filters: Array<{ value: InvoiceFilter; label: string }> = [
    { value: "all", label: "All" },
    { value: "draft", label: "Draft" },
    { value: "sent", label: "Sent" },
    { value: "paid", label: "Paid" },
  ];

  const stats = [
    {
      label: "Outstanding",
      value: formatMoney(outstandingCents, currency),
      sub: `${invoices.filter((invoice) => invoice.status === "SENT").length} sent unpaid`,
      icon: Clock3,
      color: "var(--info)",
    },
    {
      label: "Paid",
      value: formatMoney(paidCents, currency),
      sub: `${invoices.filter((invoice) => invoice.status === "PAID").length} paid invoices`,
      icon: CheckCircle2,
      color: "var(--success)",
    },
    {
      label: "Drafts",
      value: formatMoney(draftCents, currency),
      sub: `${invoices.filter((invoice) => invoice.status === "DRAFT").length} draft ${pluralize(invoices.filter((invoice) => invoice.status === "DRAFT").length, "invoice")}`,
      icon: FileText,
      color: "var(--muted-2)",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-2">Get paid for the work</p>
          <h1 className="mt-1.5 flex items-center gap-3 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[38px]">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-soft text-primary">
              <ReceiptText className="h-5 w-5" />
            </span>
            <span>
              Invoices<span className="text-primary">.</span>
            </span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Generate client-ready invoices from uninvoiced billable time, then customize every detail, line item,
            color, and term.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link prefetch={false}
            href="/billable"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-[12px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            Billable hours
          </Link>
          <Link prefetch={false}
            href="/invoices/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-[12px] font-bold text-primary-contrast transition-colors hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" /> Generate invoice
          </Link>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">{stat.label}</p>
              <span
                className="grid h-7 w-7 place-items-center rounded-lg"
                style={{ background: `color-mix(in srgb, ${stat.color} 12%, transparent)`, color: stat.color }}
              >
                <stat.icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-1.5 text-[22px] font-extrabold tracking-[-0.03em]">{stat.value}</p>
            <p className="text-[10px] font-medium text-muted-2">{stat.sub}</p>
          </div>
        ))}
      </div>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <div className="flex flex-wrap gap-1">
            {filters.map((entry) => (
              <Link prefetch={false}
                key={entry.value}
                href={entry.value === "all" ? "/invoices" : `/invoices?status=${entry.value}`}
                className={cn(
                  "inline-flex h-8 items-center rounded-lg px-3 text-[11px] font-semibold transition-colors",
                  filter === entry.value
                    ? "bg-primary-soft text-primary"
                    : "text-muted hover:bg-surface-2 hover:text-text",
                )}
              >
                {entry.label}
              </Link>
            ))}
          </div>
          <p className="text-[11px] text-muted">
            {filtered.length} {pluralize(filtered.length, "invoice")}
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <ReceiptText className="mx-auto h-7 w-7 text-muted-2" />
            <p className="mt-3 text-sm font-semibold">
              {invoices.length === 0 ? "No invoices yet" : "No invoices match this filter"}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted">
              {invoices.length === 0
                ? "Track billable time with a project rate, then generate an invoice from uninvoiced entries."
                : "Try another status filter or generate a new invoice."}
            </p>
            {invoices.length === 0 ? (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <Link prefetch={false}
                  href="/billable"
                  className="inline-flex h-9 items-center rounded-xl border border-border bg-surface px-3.5 text-[11px] font-semibold hover:bg-surface-2"
                >
                  View billable hours
                </Link>
                <Link prefetch={false}
                  href="/invoices/new"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[11px] font-bold text-primary-contrast hover:bg-primary-hover"
                >
                  <Plus className="h-3.5 w-3.5" /> Generate invoice
                </Link>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-border bg-surface-2/60 text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2">
                  <th className="px-4 py-2.5 text-left">Invoice</th>
                  <th className="px-3 py-2.5 text-left">Client</th>
                  <th className="px-3 py-2.5 text-left">Issued</th>
                  <th className="px-3 py-2.5 text-left">Due</th>
                  <th className="px-3 py-2.5 text-left">Status</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                  <th className="w-9 px-2 py-2" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((invoice) => {
                  const statusMeta = STATUS_META[invoice.status];
                  const overdue =
                    invoice.status !== "PAID" && invoice.dueDate.toISOString().slice(0, 10) < todayKey;
                  return (
                    <tr
                      key={invoice.id}
                      className="group border-b border-border/70 last:border-b-0 hover:bg-surface-2/40"
                    >
                      <td className="px-4 py-3">
                        <Link prefetch={false} href={`/invoices/${invoice.id}`} className="font-bold hover:text-primary">
                          {invoice.number}
                        </Link>
                        <span className="block text-[9px] text-muted-2">
                          {invoice._count.items} {pluralize(invoice._count.items, "line")}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <Link prefetch={false} href={`/invoices/${invoice.id}`} className="font-semibold hover:text-primary">
                          {invoice.clientName}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-muted">{invoiceDate(invoice.issueDate)}</td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <span className={overdue ? "font-semibold text-danger" : "text-muted"}>
                          {invoiceDate(invoice.dueDate)}
                        </span>
                        {overdue ? (
                          <span className="block text-[9px] font-semibold uppercase tracking-wide text-danger">
                            Overdue
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-bold tabular-nums">
                        {formatMoney(invoice.totalCents, invoice.currency)}
                      </td>
                      <td className="px-2 py-2 text-right">
                        <Link prefetch={false}
                          href={`/invoices/${invoice.id}`}
                          aria-label={`Open invoice ${invoice.number}`}
                          className="inline-grid h-7 w-7 place-items-center rounded-md text-muted-2 hover:bg-surface-2 hover:text-text"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
