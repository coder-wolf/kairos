import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  DollarSign,
  Layers,
  ReceiptText,
  TrendingUp,
} from "lucide-react";
import { BillableControls } from "@/components/billable/billable-controls";
import { BillingPricingForm } from "@/components/billable/billing-pricing-form";
import { SessionTable } from "@/components/sessions/session-table";
import { Badge } from "@/components/ui/badge";
import { totalSeconds } from "@/lib/analytics";
import {
  calculateBillableAmount,
  formatDecimalHours,
  formatHourlyRate,
  formatMoney,
  resolveItemBilling,
} from "@/lib/billing-rates";
import { getAppContext, toItemOptions, toSessionRows } from "@/lib/dal";
import { getAncestorPath, getSubtreeIds } from "@/lib/items";
import { getEarliestSession, getSessionsWindow } from "@/lib/queries";
import {
  getDateRange,
  overlapSeconds,
  toDateKey,
  type RangePreset,
} from "@/lib/time";
import { formatDuration, paletteColor, pluralize } from "@/lib/utils";

export const metadata: Metadata = { title: "Billable Hours" };

const VALID_PRESETS: RangePreset[] = [
  "week",
  "last_week",
  "month",
  "last_month",
  "year",
  "all",
  "custom",
];

const PAGE_SIZE = 25;

type EntryStatus = "billable" | "all" | "internal";

function monthDayLabel(date: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone: timezone, month: "short", day: "numeric" }).format(date);
}

export default async function BillablePage({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string;
    item?: string;
    status?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const { user, items } = await getAppContext();
  const tz = user.timezone;
  const now = new Date();
  const todayKey = toDateKey(now, tz);

  const preset: RangePreset = VALID_PRESETS.includes(params.range as RangePreset)
    ? (params.range as RangePreset)
    : "month";
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const from = params.from && datePattern.test(params.from) ? params.from : undefined;
  const to = params.to && datePattern.test(params.to) ? params.to : undefined;
  const entryStatus: EntryStatus =
    params.status === "all" ? "all" : params.status === "internal" ? "internal" : "billable";

  const earliest = await getEarliestSession(user.workspace.id);
  const range = getDateRange(preset, tz, user.weekStartsOn, {
    now,
    from,
    to,
    earliest: earliest?.startTime,
  });

  const selectedItem = params.item ? items.find((item) => item.id === params.item) ?? null : null;
  const subtree = selectedItem ? getSubtreeIds(items, selectedItem.id) : null;

  const rawSessions = await getSessionsWindow(user.workspace.id, range.start, range.end);
  const sessions = rawSessions
    .filter((session) => !subtree || subtree.has(session.itemId))
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime());

  const totalTrackedSeconds = totalSeconds(sessions, range.start, range.end);
  const billableSessions = sessions.filter((session) => session.billable);
  const billableSeconds = totalSeconds(billableSessions, range.start, range.end);
  const billableCents = billableSessions.reduce((acc, session) => {
    const overlap = overlapSeconds(session.startTime, session.endTime, range.start, range.end);
    return acc + calculateBillableAmount(overlap, session.hourlyRateCents, true);
  }, 0);
  const internalSeconds = Math.max(0, totalTrackedSeconds - billableSeconds);
  const billableShare = totalTrackedSeconds > 0 ? billableSeconds / totalTrackedSeconds : 0;
  const effectiveRateCents =
    billableSeconds > 0 ? Math.round(billableCents / (billableSeconds / 3600)) : null;
  const uninvoicedBillableCents = billableSessions
    .filter((session) => !session.invoiceId)
    .reduce((acc, session) => {
      const overlap = overlapSeconds(session.startTime, session.endTime, range.start, range.end);
      return acc + calculateBillableAmount(overlap, session.hourlyRateCents, true);
    }, 0);

  const byItem = new Map<string, { seconds: number; cents: number; entryCount: number }>();
  for (const session of billableSessions) {
    const overlap = overlapSeconds(session.startTime, session.endTime, range.start, range.end);
    if (overlap <= 0) continue;
    const entry = byItem.get(session.itemId) ?? { seconds: 0, cents: 0, entryCount: 0 };
    entry.seconds += overlap;
    entry.cents += calculateBillableAmount(overlap, session.hourlyRateCents, true);
    entry.entryCount += 1;
    byItem.set(session.itemId, entry);
  }

  const projectRows = Array.from(byItem.entries())
    .map(([itemId, entry], index) => {
      const item = items.find((candidate) => candidate.id === itemId);
      const path = getAncestorPath(items, itemId);
      return {
        id: itemId,
        name: item?.name ?? "Deleted item",
        icon: item?.icon ?? "•",
        color: item?.color ?? paletteColor(index),
        parentPath: path
          .slice(0, -1)
          .map((ancestor) => ancestor.name)
          .join(" / "),
        ...entry,
        effectiveRateCents:
          entry.seconds > 0 ? Math.round(entry.cents / (entry.seconds / 3600)) : null,
      };
    })
    .sort((a, b) => b.cents - a.cents || b.seconds - a.seconds);

  const filteredEntries =
    entryStatus === "billable"
      ? sessions.filter((session) => session.billable)
      : entryStatus === "internal"
        ? sessions.filter((session) => !session.billable)
        : sessions;

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const requestedPage = Math.max(1, Number(params.page) || 1);
  const safePage = Math.min(requestedPage, totalPages);
  const pageSessions = filteredEntries.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const entryRows = toSessionRows(pageSessions, items);
  const itemOptions = toItemOptions(items);

  const workspaceBilling = {
    currency: user.workspace.currency,
    defaultHourlyRateCents: user.workspace.defaultHourlyRateCents,
  };
  const billableProjectCount = items.filter(
    (item) => !item.isSystem && resolveItemBilling(items, item.id, workspaceBilling).billable,
  ).length;

  const buildUrl = (overrides: Record<string, string | undefined>) => {
    const search = new URLSearchParams();
    const values: Record<string, string | undefined> = {
      range: preset,
      item: selectedItem?.id,
      status: entryStatus === "billable" ? undefined : entryStatus,
      from: preset === "custom" ? from : undefined,
      to: preset === "custom" ? to : undefined,
      page: undefined,
      ...overrides,
    };
    for (const [key, value] of Object.entries(values)) {
      if (value) search.set(key, value);
    }
    return `/billable?${search.toString()}`;
  };

  const entryTitle =
    entryStatus === "billable"
      ? "Billable entries"
      : entryStatus === "internal"
        ? "Non-billable entries"
        : "All entries";
  const entrySubtitle = `${filteredEntries.length} ${pluralize(filteredEntries.length, "entry", "entries")} · ${range.label.toLowerCase()}${
    selectedItem ? ` · ${selectedItem.name}` : ""
  }`;
  const setupNeeded = billableProjectCount === 0 && billableSessions.length === 0;
  const invoiceParams = new URLSearchParams();
  if (selectedItem) invoiceParams.set("item", selectedItem.id);
  invoiceParams.set("from", toDateKey(range.start, tz));
  invoiceParams.set("to", toDateKey(new Date(range.end.getTime() - 1), tz));
  const invoiceCreateUrl = `/invoices/new?${invoiceParams.toString()}`;

  const stats = [
    {
      label: "Billable hours",
      value: `${formatDecimalHours(billableSeconds)}h`,
      sub: `${formatDuration(billableSeconds, { zero: "0h" })} · ${Math.round(billableShare * 100)}% of tracked`,
      icon: Clock3,
      color: "var(--success)",
    },
    {
      label: "Billable value",
      value: formatMoney(billableCents, user.workspace.currency),
      sub: `${billableSessions.length} ${pluralize(billableSessions.length, "billable entry", "billable entries")}`,
      icon: DollarSign,
      color: "var(--primary)",
    },
    {
      label: "Effective rate",
      value:
        effectiveRateCents === null
          ? "—"
          : `${formatMoney(effectiveRateCents, user.workspace.currency)}/hr`,
      sub: "weighted by saved entry rates",
      icon: TrendingUp,
      color: "var(--accent)",
    },
    {
      label: "Internal time",
      value: formatDuration(internalSeconds, { zero: "0h" }),
      sub: `${formatDuration(totalTrackedSeconds, { zero: "0h" })} total tracked`,
      icon: Layers,
      color: "var(--muted-2)",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-2">Client-ready time</p>
          <h1 className="mt-1.5 flex items-center gap-3 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[38px]">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-success-soft text-success">
              <ReceiptText className="h-5 w-5" />
            </span>
            <span>
              Billable hours<span className="text-primary">.</span>
            </span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Billable time, saved rates, and amounts for {range.label.toLowerCase()}
            {selectedItem ? (
              <>
                {" "}inside <strong className="font-semibold text-text">{selectedItem.name}</strong>
              </>
            ) : (
              " across your workspace"
            )}
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link prefetch={false}
            href="/history?billable=1"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-[11px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            Open in history <ChevronRight className="h-3.5 w-3.5" />
          </Link>
          <Link prefetch={false}
            href={invoiceCreateUrl}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[11px] font-bold text-primary-contrast transition-colors hover:bg-primary-hover"
          >
            <ReceiptText className="h-3.5 w-3.5" /> Generate invoice
          </Link>
        </div>
      </header>

      <BillableControls
        preset={preset}
        itemId={selectedItem?.id}
        status={entryStatus}
        from={from}
        to={to}
        items={itemOptions}
        todayKey={todayKey}
      />

      {setupNeeded ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[12px] font-bold">No billable projects yet</p>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">
              Mark a project billable in its Edit details dialog, or set the default hourly rate in the Pricing card below.
            </p>
          </div>
          <Link prefetch={false}
            href="/workspace"
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft px-3 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15"
          >
            Open projects
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
            <p className="truncate text-[10px] font-medium text-muted-2">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-bold tracking-tight">By project</h2>
              <p className="text-[11px] text-muted">
                {range.label} · {billableProjectCount} billable {pluralize(billableProjectCount, "project")}
              </p>
            </div>
            {billableCents > 0 ? (
              <Badge tone="success">
                {Math.round(billableShare * 100)}% of tracked time
              </Badge>
            ) : null}
          </div>
          {projectRows.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <ReceiptText className="mx-auto h-6 w-6 text-muted-2" />
              <p className="mt-2 text-sm font-semibold">No billable value in this range</p>
              <p className="mt-1 text-xs text-muted">
                Mark projects billable or toggle an entry while tracking to see the breakdown here.
              </p>
            </div>
          ) : (
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-border bg-surface-2/60 text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2">
                    <th className="px-4 py-2.5 text-left">Project</th>
                    <th className="px-3 py-2.5 text-right">Billable time</th>
                    <th className="px-3 py-2.5 text-right">Effective rate</th>
                    <th className="px-3 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5 text-right">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {projectRows.map((row) => {
                    const share = billableCents > 0 ? row.cents / billableCents : 0;
                    return (
                      <tr key={row.id} className="border-b border-border/70 last:border-b-0 hover:bg-surface-2/40">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm"
                              style={{
                                background: `${row.color}14`,
                                color: row.color,
                              }}
                            >
                              {row.icon}
                            </span>
                            <div className="min-w-0">
                              <Link prefetch={false}
                                href={`/items/${row.id}`}
                                className="block max-w-[260px] truncate font-semibold hover:text-primary"
                              >
                                {row.name}
                              </Link>
                              <span className="block max-w-[280px] truncate text-[9px] text-muted-2">
                                {row.parentPath || `${row.entryCount} ${pluralize(row.entryCount, "entry", "entries")}`}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums">
                          {formatDuration(row.seconds, { zero: "0h" })}
                          <span className="block text-[9px] font-medium text-muted-2">
                            {formatDecimalHours(row.seconds)} h
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right text-muted">
                          {formatHourlyRate(row.effectiveRateCents, user.workspace.currency)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-bold tabular-nums text-success">
                          {formatMoney(row.cents, user.workspace.currency)}
                        </td>
                        <td className="w-[120px] px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-surface-3">
                              <div
                                className="h-full rounded-full bg-success"
                                style={{ width: `${Math.max(2, share * 100)}%` }}
                              />
                            </div>
                            <span className="w-8 text-right text-[10px] font-semibold tabular-nums text-muted">
                              {Math.round(share * 100)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-bold tracking-tight">Pricing</h2>
              <p className="text-[11px] text-muted">Set workspace billing defaults right here on the billable page.</p>
            </div>
            <BillingPricingForm
              currency={user.workspace.currency}
              defaultHourlyRateCents={user.workspace.defaultHourlyRateCents}
            />
            <dl className="divide-y divide-border border-t border-border text-[12px]">
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-muted">Billable projects</dt>
                <dd className="font-semibold">{billableProjectCount}</dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-muted">Billable entries</dt>
                <dd className="font-semibold">{billableSessions.length}</dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-muted">Uninvoiced value</dt>
                <dd className="font-semibold text-success">
                  {formatMoney(uninvoicedBillableCents, user.workspace.currency)}
                </dd>
              </div>
            </dl>
            <div className="border-t border-border p-4">
              <p className="text-[10.5px] leading-5 text-muted">
                Each entry keeps its own rate snapshot, so changing a price later never rewrites past billable
                amounts.
              </p>
              <Link prefetch={false}
                href="/workspace"
                className="mt-3 flex h-9 items-center justify-between rounded-xl bg-surface-2 px-3 text-[11px] font-semibold transition-colors hover:bg-surface-3"
              >
                Manage project rates
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>

          <section className="card p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">Report window</p>
            <p className="mt-2 text-[12px] font-semibold">{range.label}</p>
            <p className="mt-1 text-[10.5px] text-muted">
              {monthDayLabel(range.start, tz)} – {monthDayLabel(new Date(range.end.getTime() - 1), tz)}
            </p>
            <div className="mt-3 flex items-center justify-between text-[10px] font-semibold text-muted">
              <span>Billable share</span>
              <span>{Math.round(billableShare * 100)}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-success transition-[width]"
                style={{ width: `${Math.round(billableShare * 100)}%` }}
              />
            </div>
          </section>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">{entryTitle}</h2>
            <p className="text-[11px] text-muted">{entrySubtitle}</p>
          </div>
          {entryStatus !== "all" ? (
            <Link prefetch={false}
              href={buildUrl({ status: "all", page: undefined })}
              className="text-[11px] font-bold text-muted hover:text-primary"
            >
              Show all entries
            </Link>
          ) : (
            <Link prefetch={false}
              href={buildUrl({ status: "billable", page: undefined })}
              className="text-[11px] font-bold text-muted hover:text-primary"
            >
              Billable only
            </Link>
          )}
        </div>

        {entryRows.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <ReceiptText className="mx-auto h-6 w-6 text-muted-2" />
            <p className="mt-2 text-sm font-semibold">
              {entryStatus === "billable"
                ? "No billable entries in this range"
                : entryStatus === "internal"
                  ? "No non-billable entries in this range"
                  : "No entries in this range"}
            </p>
            <p className="mt-1 text-xs text-muted">
              Try another period or project filter, or add a time entry.
            </p>
            {entryStatus !== "all" ? (
              <Link prefetch={false}
                href={buildUrl({ status: "all", page: undefined })}
                className="mt-4 inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-[11px] font-semibold hover:bg-surface-2"
              >
                Show all entries
              </Link>
            ) : null}
          </div>
        ) : (
          <SessionTable
            sessions={entryRows}
            timezone={tz}
            currency={user.workspace.currency}
            emptyState={
              <p className="px-5 py-10 text-center text-xs text-muted">No entries in this range.</p>
            }
          />
        )}

        {totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-border px-5 py-3">
            <p className="text-[11px] text-muted">
              Page {safePage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Link prefetch={false}
                href={buildUrl({ page: String(Math.max(1, safePage - 1)) })}
                className={`inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-[11px] font-semibold ${
                  safePage === 1 ? "pointer-events-none opacity-40" : "hover:bg-surface-2"
                }`}
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </Link>
              <Link prefetch={false}
                href={buildUrl({ page: String(Math.min(totalPages, safePage + 1)) })}
                className={`inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-[11px] font-semibold ${
                  safePage === totalPages ? "pointer-events-none opacity-40" : "hover:bg-surface-2"
                }`}
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : null}
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-border bg-surface/60 px-4 py-3.5">
        <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-[11px] leading-5 text-muted">
          <strong className="font-semibold text-text">How amounts are calculated:</strong> each entry stores the
          billable flag and hourly rate in effect when it was saved. Amounts are rounded per entry to the nearest
          cent, and parent project filters include all descendant time.
        </p>
      </div>
    </div>
  );
}
