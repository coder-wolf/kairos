"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarRange, FileText, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createInvoice } from "@/app/actions/invoices";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { flattenItemOptions } from "@/lib/item-options";
import type { ItemOption } from "@/lib/types";

export function NewInvoiceForm({
  items,
  defaultItemId,
  defaultFrom,
  defaultTo,
  todayKey,
  defaultDueDate,
  defaultBusinessName,
  currency,
}: {
  items: ItemOption[];
  defaultItemId?: string;
  defaultFrom: string;
  defaultTo: string;
  todayKey: string;
  defaultDueDate: string;
  defaultBusinessName: string;
  currency: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const submittingRef = React.useRef(false);
  const itemOptions = React.useMemo(() => flattenItemOptions(items, true), [items]);
  const initialItem = defaultItemId ? itemOptions.find((item) => item.id === defaultItemId) : null;

  const [itemId, setItemId] = React.useState(defaultItemId ?? "");
  const [from, setFrom] = React.useState(defaultFrom);
  const [to, setTo] = React.useState(defaultTo);
  const [businessName, setBusinessName] = React.useState(defaultBusinessName);
  const [clientName, setClientName] = React.useState(initialItem?.label ?? "");
  const [clientEmail, setClientEmail] = React.useState("");
  const [clientPhone, setClientPhone] = React.useState("");
  const [clientAddress, setClientAddress] = React.useState("");
  const [issueDate, setIssueDate] = React.useState(todayKey);
  const [dueDate, setDueDate] = React.useState(defaultDueDate);
  const [notes, setNotes] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      if (submittingRef.current) return;
      submittingRef.current = true;
      try {
        const result = await createInvoice({
          itemId: itemId || null,
          from,
          to,
          businessName,
          clientName,
          clientEmail: clientEmail || undefined,
          clientPhone: clientPhone || undefined,
          clientAddress: clientAddress || undefined,
          issueDate,
          dueDate,
          notes: notes || undefined,
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        toast.success("Invoice generated — customize anything on the next screen");
        router.push(`/invoices/${result.id}`);
        router.refresh();
      } finally {
        submittingRef.current = false;
      }
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <section className="card overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-success-soft text-success">
              <CalendarRange className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-sm font-bold tracking-tight">Source time</h2>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            Choose a project and date range. Only uninvoiced billable entries with a saved rate are included.
          </p>
        </div>
        <div className="space-y-4 p-5">
          <Field
            label="Project"
            hint="Selecting an area or project includes all descendants. Leave as whole workspace to invoice all uninvoiced billable time."
          >
            <Select value={itemId} onChange={(event) => setItemId(event.target.value)}>
              <option value="">Whole workspace</option>
              {itemOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {"— ".repeat(option.depth)}
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Billable time from">
              <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} required />
            </Field>
            <Field label="Billable time to">
              <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} required />
            </Field>
          </div>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-bold tracking-tight">Bill to</h2>
          <p className="mt-1 text-[11px] text-muted">
            Client details are saved on the invoice as a snapshot.
          </p>
        </div>
        <div className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Client name">
              <Input
                value={clientName}
                onChange={(event) => setClientName(event.target.value)}
                placeholder="e.g. Acme Studio"
                maxLength={160}
                required
              />
            </Field>
            <Field label="Client email" hint="Optional.">
              <Input
                type="email"
                value={clientEmail}
                onChange={(event) => setClientEmail(event.target.value)}
                placeholder="billing@client.com"
                maxLength={200}
              />
            </Field>
          </div>
          <Field label="Client phone" hint="Optional.">
            <Input
              value={clientPhone}
              onChange={(event) => setClientPhone(event.target.value)}
              placeholder="+1 555 0100"
              maxLength={80}
            />
          </Field>
          <Field label="Client address" hint="Optional. Shown in the Bill to block.">
            <Textarea
              value={clientAddress}
              onChange={(event) => setClientAddress(event.target.value)}
              placeholder={"Street address\nCity, State ZIP\nCountry"}
              maxLength={800}
              className="min-h-20"
            />
          </Field>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary-soft text-primary">
              <FileText className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-sm font-bold tracking-tight">Invoice details</h2>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            A number like INV-{todayKey.slice(0, 4)}-0001 is assigned automatically. After generating you can edit
            every field, line item, project name, tax, discount, terms, and more.
          </p>
        </div>
        <div className="space-y-4 p-5">
          <Field
            label="Business name"
            hint="Optional. Shown on the invoice; your Kairos workspace name is never added automatically."
          >
            <Input
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              placeholder="Your business or your name"
              maxLength={160}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Issue date">
              <Input
                type="date"
                value={issueDate}
                onChange={(event) => setIssueDate(event.target.value)}
                required
              />
            </Field>
            <Field label="Due date">
              <Input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required />
            </Field>
          </div>
          <Field label="Notes" hint="Optional. Payment instructions, thank-you note, or anything else.">
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Thank you for your business. Payment details…"
              maxLength={3000}
              className="min-h-24"
            />
          </Field>
          <div className="flex items-start gap-2 rounded-xl border border-border bg-surface-2/50 px-3 py-2.5 text-[10.5px] leading-5 text-muted">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              All amounts are calculated from each entry&apos;s saved {currency} hourly rate. Entries attached to this
              invoice are marked invoiced so they won&apos;t be billed twice.
            </span>
          </div>
        </div>
      </section>

      {error ? (
        <p className="rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link prefetch={false}
          href="/billable"
          className="inline-flex h-10 items-center rounded-xl px-3 text-[12px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
        >
          Back to billable hours
        </Link>
        <Button type="submit" size="lg" loading={pending} className="gap-2">
          <FileText className="h-4 w-4" /> Generate invoice
        </Button>
      </div>
    </form>
  );
}
