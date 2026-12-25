"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { saveInvoice } from "@/app/actions/invoices";
import { Button } from "@/components/ui/button";
import {
  CURRENCIES,
  centsToDollarInput,
  dollarsToCents,
  formatMoney,
} from "@/lib/billing-rates";
import { cn } from "@/lib/utils";

type EditorInvoice = {
  id: string;
  number: string;
  template: string;
  projectName: string | null;
  logo: string | null;
  businessName: string;
  businessEmail: string | null;
  businessAddress: string | null;
  businessPhone: string | null;
  businessWebsite: string | null;
  businessTaxId: string | null;
  clientName: string;
  clientEmail: string | null;
  clientAddress: string | null;
  clientPhone: string | null;
  currency: string;
  issueDate: string;
  dueDate: string;
  notes: string | null;
  terms: string | null;
  footer: string | null;
  discountLabel: string | null;
  discountCents: number;
  taxLabel: string | null;
  taxRateBps: number;
  items: Array<{
    id: string;
    description: string;
    projectName: string | null;
    workDate: string | null;
    quantity: number;
    hourlyRateCents: number;
  }>;
};

type EditorItem = {
  key: string;
  description: string;
  projectName: string;
  workDate: string;
  quantity: string;
  rate: string;
};

let itemKeyCounter = 0;
function nextItemKey() {
  itemKeyCounter += 1;
  return `invoice-item-${Date.now()}-${itemKeyCounter}`;
}

function quantityInput(value: number) {
  return String(Number(value.toFixed(6)));
}

function parseQuantity(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
}

const cellInput =
  "w-full rounded-md border border-neutral-200 bg-neutral-50/50 px-2 py-1 text-[11px] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 hover:bg-neutral-50 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10";
const metaInput =
  "mt-0.5 h-8 w-full rounded-md border border-neutral-200 bg-neutral-50/50 px-2 text-[11px] font-semibold text-neutral-900 outline-none transition-colors hover:bg-neutral-50 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10";
const titleInput =
  "w-full rounded-md border border-neutral-200 bg-neutral-50/50 px-2 py-1 text-[15px] font-bold tracking-[-0.01em] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 hover:bg-neutral-50 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10";

function MetaField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] font-medium text-neutral-500">{label}</span>
      {children}
    </label>
  );
}

export function InvoiceEditor({ invoice }: { invoice: EditorInvoice }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  const [number, setNumber] = React.useState(invoice.number);
  const [projectName, setProjectName] = React.useState(invoice.projectName ?? "");
  const [logo, setLogo] = React.useState(invoice.logo ?? "");
  const [businessName, setBusinessName] = React.useState(invoice.businessName);
  const [businessEmail, setBusinessEmail] = React.useState(invoice.businessEmail ?? "");
  const [businessPhone, setBusinessPhone] = React.useState(invoice.businessPhone ?? "");
  const [businessWebsite, setBusinessWebsite] = React.useState(invoice.businessWebsite ?? "");
  const [businessAddress, setBusinessAddress] = React.useState(invoice.businessAddress ?? "");
  const [businessTaxId, setBusinessTaxId] = React.useState(invoice.businessTaxId ?? "");
  const [clientName, setClientName] = React.useState(invoice.clientName);
  const [clientEmail, setClientEmail] = React.useState(invoice.clientEmail ?? "");
  const [clientPhone, setClientPhone] = React.useState(invoice.clientPhone ?? "");
  const [clientAddress, setClientAddress] = React.useState(invoice.clientAddress ?? "");
  const [currency, setCurrency] = React.useState(invoice.currency);
  const [issueDate, setIssueDate] = React.useState(invoice.issueDate);
  const [dueDate, setDueDate] = React.useState(invoice.dueDate);
  const [notes, setNotes] = React.useState(invoice.notes ?? "");
  const [terms, setTerms] = React.useState(invoice.terms ?? "");
  const [footer, setFooter] = React.useState(invoice.footer ?? "");
  const [discountLabel, setDiscountLabel] = React.useState(invoice.discountLabel ?? "");
  const [discount, setDiscount] = React.useState(centsToDollarInput(invoice.discountCents));
  const [taxLabel, setTaxLabel] = React.useState(invoice.taxLabel ?? "");
  const [taxRate, setTaxRate] = React.useState(
    invoice.taxRateBps ? String(invoice.taxRateBps / 100) : "",
  );
  const [items, setItems] = React.useState<EditorItem[]>(() =>
    invoice.items.map((item) => ({
      key: nextItemKey(),
      description: item.description,
      projectName: item.projectName ?? "",
      workDate: item.workDate ?? "",
      quantity: quantityInput(item.quantity),
      rate: centsToDollarInput(item.hourlyRateCents),
    })),
  );

  const initialSnapshot = React.useMemo(
    () =>
      JSON.stringify({
        number: invoice.number,
        projectName: invoice.projectName ?? "",
        logo: invoice.logo ?? "",
        businessName: invoice.businessName,
        businessEmail: invoice.businessEmail ?? "",
        businessPhone: invoice.businessPhone ?? "",
        businessWebsite: invoice.businessWebsite ?? "",
        businessAddress: invoice.businessAddress ?? "",
        businessTaxId: invoice.businessTaxId ?? "",
        clientName: invoice.clientName,
        clientEmail: invoice.clientEmail ?? "",
        clientPhone: invoice.clientPhone ?? "",
        clientAddress: invoice.clientAddress ?? "",
        currency: invoice.currency,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        notes: invoice.notes ?? "",
        terms: invoice.terms ?? "",
        footer: invoice.footer ?? "",
        discountLabel: invoice.discountLabel ?? "",
        discount: centsToDollarInput(invoice.discountCents),
        taxLabel: invoice.taxLabel ?? "",
        taxRate: invoice.taxRateBps ? String(invoice.taxRateBps / 100) : "",
        items: invoice.items.map((item) => ({
          description: item.description,
          projectName: item.projectName ?? "",
          workDate: item.workDate ?? "",
          quantity: quantityInput(item.quantity),
          rate: centsToDollarInput(item.hourlyRateCents),
        })),
      }),
    [invoice],
  );

  const currentSnapshot = JSON.stringify({
    number,
    projectName,
    logo,
    businessName,
    businessEmail,
    businessPhone,
    businessWebsite,
    businessAddress,
    businessTaxId,
    clientName,
    clientEmail,
    clientPhone,
    clientAddress,
    currency,
    issueDate,
    dueDate,
    notes,
    terms,
    footer,
    discountLabel,
    discount,
    taxLabel,
    taxRate,
    items: items.map(({ description, projectName: lineProject, workDate, quantity, rate }) => ({
      description,
      projectName: lineProject,
      workDate,
      quantity,
      rate,
    })),
  });
  const dirty = currentSnapshot !== initialSnapshot;

  React.useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const guardLeave = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!dirty) return;
    if (!window.confirm("Discard unsaved invoice changes?")) event.preventDefault();
  };

  const updateItem = (key: string, patch: Partial<EditorItem>) => {
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    setItems((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const addItem = () => {
    setItems((current) => [
      ...current,
      {
        key: nextItemKey(),
        description: "",
        projectName: "",
        workDate: "",
        quantity: "1",
        rate: "",
      },
    ]);
  };

  const duplicateItem = (item: EditorItem) => {
    setItems((current) => {
      const index = current.findIndex((candidate) => candidate.key === item.key);
      const copy = { ...item, key: nextItemKey() };
      if (index === -1) return [...current, copy];
      return [...current.slice(0, index + 1), copy, ...current.slice(index + 1)];
    });
  };

  const removeItem = (key: string) => {
    setItems((current) => current.filter((item) => item.key !== key));
  };

  const itemAmountCents = (item: EditorItem) => {
    const quantity = parseQuantity(item.quantity);
    const rate = dollarsToCents(item.rate);
    if (!Number.isFinite(quantity) || quantity <= 0 || rate === null) return 0;
    return Math.round(quantity * rate);
  };

  const subtotalCents = items.reduce((acc, item) => acc + itemAmountCents(item), 0);
  const discountCents = dollarsToCents(discount) ?? 0;
  const taxPercent = Number(taxRate);
  const taxRateBps = Number.isFinite(taxPercent) && taxPercent > 0 ? Math.round(taxPercent * 100) : 0;
  const taxableCents = Math.max(0, subtotalCents - discountCents);
  const taxCents = Math.round((taxableCents * taxRateBps) / 10000);
  const totalCents = taxableCents + taxCents;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (items.some((item) => !item.description.trim())) {
      setError("Every line item needs a description.");
      return;
    }
    if (items.some((item) => !Number.isFinite(parseQuantity(item.quantity)) || parseQuantity(item.quantity) <= 0)) {
      setError("Every line item needs a quantity greater than zero.");
      return;
    }
    if (items.some((item) => dollarsToCents(item.rate) === null)) {
      setError("Enter a valid rate for every line item.");
      return;
    }
    if (discount.trim() && dollarsToCents(discount) === null) {
      setError("Enter a valid discount amount.");
      return;
    }
    if (taxRate.trim() && (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100)) {
      setError("Tax rate must be between 0 and 100.");
      return;
    }
    if (discountCents > subtotalCents) {
      setError("Discount can't be larger than the subtotal.");
      return;
    }

    startTransition(async () => {
      const result = await saveInvoice({
        id: invoice.id,
        number,
        template: invoice.template,
        projectName: projectName.trim() || null,
        logo: logo.trim() || null,
        businessName,
        businessEmail: businessEmail || null,
        businessAddress: businessAddress || null,
        businessPhone: businessPhone || null,
        businessWebsite: businessWebsite || null,
        businessTaxId: businessTaxId || null,
        clientName,
        clientEmail: clientEmail || null,
        clientAddress: clientAddress || null,
        clientPhone: clientPhone || null,
        currency,
        issueDate,
        dueDate,
        notes: notes || null,
        terms: terms || null,
        footer: footer || null,
        discountLabel: discountLabel || null,
        discountCents,
        taxLabel: taxLabel || null,
        taxRateBps,
        items: items.map((item) => ({
          description: item.description,
          projectName: item.projectName.trim() || null,
          workDate: item.workDate || null,
          quantity: parseQuantity(item.quantity),
          hourlyRateCents: dollarsToCents(item.rate) ?? 0,
        })),
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success("Invoice saved");
      router.push(`/invoices/${invoice.id}`);
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <header className="no-print sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface/95 px-4 py-3 shadow-(--shadow-card) backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/invoices/${invoice.id}`}
            onClick={guardLeave}
            aria-label="Back to invoice"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-[13px] font-bold tracking-tight">
                Edit invoice <span className="font-semibold text-muted">{number || "—"}</span>
              </p>
              {dirty ? (
                <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-warning">
                  Unsaved changes
                </span>
              ) : (
                <span className="rounded-full bg-success-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-success">
                  Saved
                </span>
              )}
            </div>
            <p className="mt-0.5 hidden truncate text-[10.5px] text-muted sm:block">
              Click any field on the invoice to edit. Totals update live.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/invoices/${invoice.id}`}
            onClick={guardLeave}
            className="inline-flex h-9 items-center rounded-xl px-3 text-[12px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            Cancel
          </Link>
          <Button type="submit" loading={pending} className="gap-2">
            <Save className="h-4 w-4" /> Save invoice
          </Button>
        </div>
      </header>

      {error ? (
        <p className="no-print rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}

      <article className="invoice-document invoice-latex invoice-sheet mx-auto w-[210mm] max-w-full min-h-[297mm] bg-white p-[14mm] text-neutral-900 border border-neutral-200 shadow-xl max-[840px]:min-h-0 max-[840px]:px-[18px] max-[840px]:py-[24px]">
        <div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <input
                aria-label="Logo or initials"
                value={logo}
                onChange={(event) => setLogo(event.target.value)}
                maxLength={12}
                placeholder="Logo"
                className="h-11 w-11 shrink-0 rounded-md border border-neutral-200 bg-neutral-50/50 text-center text-[14px] font-bold text-neutral-900 outline-none transition-colors placeholder:text-[9px] placeholder:font-medium placeholder:text-neutral-400 hover:bg-neutral-50 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10"
              />
              <div className="min-w-0 flex-1">
                <input
                  aria-label="Business name"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  maxLength={160}
                  placeholder="Your business name"
                  className={titleInput}
                />
                <div className="mt-1 grid gap-1 sm:grid-cols-2">
                  <input
                    aria-label="Business email"
                    type="email"
                    value={businessEmail}
                    onChange={(event) => setBusinessEmail(event.target.value)}
                    maxLength={200}
                    placeholder="Email"
                    className={cn(cellInput, "text-[10.5px]")}
                  />
                  <input
                    aria-label="Business phone"
                    value={businessPhone}
                    onChange={(event) => setBusinessPhone(event.target.value)}
                    maxLength={80}
                    placeholder="Phone"
                    className={cn(cellInput, "text-[10.5px]")}
                  />
                  <input
                    aria-label="Business website"
                    value={businessWebsite}
                    onChange={(event) => setBusinessWebsite(event.target.value)}
                    maxLength={200}
                    placeholder="Website"
                    className={cn(cellInput, "text-[10.5px]")}
                  />
                  <input
                    aria-label="Tax or business ID"
                    value={businessTaxId}
                    onChange={(event) => setBusinessTaxId(event.target.value)}
                    maxLength={80}
                    placeholder="Tax / business ID"
                    className={cn(cellInput, "text-[10.5px]")}
                  />
                </div>
                <textarea
                  aria-label="Business address"
                  value={businessAddress}
                  onChange={(event) => setBusinessAddress(event.target.value)}
                  maxLength={800}
                  rows={2}
                  placeholder="Business address"
                  className={cn(cellInput, "mt-1 resize-none text-[10.5px] leading-4")}
                />
              </div>
            </div>

            <div className="w-full shrink-0 sm:w-[190px] sm:text-right">
              <p className="text-[24px] font-bold tracking-[-0.02em] text-neutral-900">INVOICE</p>
              <p className="mt-1.5 text-[10px] text-neutral-500">Invoice number</p>
              <input
                aria-label="Invoice number"
                value={number}
                onChange={(event) => setNumber(event.target.value)}
                maxLength={48}
                required
                className="mt-0.5 h-8 w-full rounded-md border border-neutral-200 bg-neutral-50/50 px-2 text-[12px] font-semibold text-neutral-900 outline-none transition-colors hover:bg-neutral-50 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10 sm:text-right"
              />
            </div>
          </div>

          <div className="mt-7 border-t border-neutral-200 pt-6">
            <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-500">Bill to</p>
                <div className="mt-2 space-y-1">
                  <input
                    aria-label="Client name"
                    value={clientName}
                    onChange={(event) => setClientName(event.target.value)}
                    maxLength={160}
                    placeholder="Client name"
                    required
                    className={titleInput}
                  />
                  <input
                    aria-label="Client email"
                    type="email"
                    value={clientEmail}
                    onChange={(event) => setClientEmail(event.target.value)}
                    maxLength={200}
                    placeholder="Email"
                    className={cn(cellInput, "text-[10.5px]")}
                  />
                  <input
                    aria-label="Client phone"
                    value={clientPhone}
                    onChange={(event) => setClientPhone(event.target.value)}
                    maxLength={80}
                    placeholder="Phone"
                    className={cn(cellInput, "text-[10.5px]")}
                  />
                  <textarea
                    aria-label="Client address"
                    value={clientAddress}
                    onChange={(event) => setClientAddress(event.target.value)}
                    maxLength={800}
                    rows={2}
                    placeholder="Client address"
                    className={cn(cellInput, "resize-none text-[10.5px] leading-4")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-5 gap-y-2">
                <MetaField label="Invoice date">
                  <input
                    aria-label="Issue date"
                    type="date"
                    value={issueDate}
                    onChange={(event) => setIssueDate(event.target.value)}
                    required
                    className={metaInput}
                  />
                </MetaField>
                <MetaField label="Due date">
                  <input
                    aria-label="Due date"
                    type="date"
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                    required
                    className={metaInput}
                  />
                </MetaField>
                <div className="col-span-2">
                  <MetaField label="Project">
                    <input
                      aria-label="Project name"
                      value={projectName}
                      onChange={(event) => setProjectName(event.target.value)}
                      maxLength={240}
                      placeholder="Project or engagement"
                      className={metaInput}
                    />
                  </MetaField>
                </div>
                <MetaField label="Currency">
                  <select
                    aria-label="Currency"
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className={metaInput}
                  >
                    {CURRENCIES.map((entry) => (
                      <option key={entry.code} value={entry.code}>
                        {entry.code} · {entry.label}
                      </option>
                    ))}
                  </select>
                </MetaField>
              </div>
            </div>
          </div>

          <div className="scroll-thin mt-8 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-[11px]">
              <thead>
                <tr className="border-y border-neutral-200 bg-neutral-50 text-[9px] font-bold uppercase tracking-[0.08em] text-neutral-500">
                  <th className="px-2 py-2.5 text-left">Description</th>
                  <th className="w-[86px] px-2 py-2.5 text-right">Qty / hrs</th>
                  <th className="w-[105px] px-2 py-2.5 text-right">Rate</th>
                  <th className="w-[112px] px-2 py-2.5 text-right">Amount</th>
                  <th className="w-[92px] px-2 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.key} className="border-b border-neutral-200 align-top transition-colors last:border-b-0 hover:bg-neutral-50/40">
                    <td className="px-1 py-2.5">
                      <input
                        aria-label={`Description line ${index + 1}`}
                        value={item.description}
                        onChange={(event) => updateItem(item.key, { description: event.target.value })}
                        placeholder="Description"
                        maxLength={240}
                        className={cn(cellInput, "font-semibold")}
                      />
                      <div className="mt-1 grid gap-1 sm:grid-cols-[minmax(0,1fr)_124px]">
                        <input
                          aria-label={`Project label line ${index + 1}`}
                          value={item.projectName}
                          onChange={(event) => updateItem(item.key, { projectName: event.target.value })}
                          placeholder="Project label"
                          maxLength={240}
                          className={cn(cellInput, "text-[10px]")}
                        />
                        <input
                          aria-label={`Work date line ${index + 1}`}
                          type="date"
                          value={item.workDate}
                          onChange={(event) => updateItem(item.key, { workDate: event.target.value })}
                          className={cn(cellInput, "text-[10px]")}
                        />
                      </div>
                    </td>
                    <td className="px-1 py-2">
                      <input
                        aria-label={`Quantity line ${index + 1}`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        value={item.quantity}
                        onChange={(event) => updateItem(item.key, { quantity: event.target.value })}
                        placeholder="1"
                        className={cn(cellInput, "text-right")}
                      />
                    </td>
                    <td className="px-1 py-2">
                      <input
                        aria-label={`Rate line ${index + 1}`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(event) => updateItem(item.key, { rate: event.target.value })}
                        placeholder="0.00"
                        className={cn(cellInput, "text-right")}
                      />
                    </td>
                    <td className="whitespace-nowrap px-2 py-4 text-right font-semibold tabular-nums text-neutral-900">
                      {formatMoney(itemAmountCents(item), currency)}
                    </td>
                    <td className="px-1 py-2.5">
                      <div className="flex items-center justify-end gap-0.5">
                        <button
                          type="button"
                          onClick={() => duplicateItem(item)}
                          className="grid h-6 w-6 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                          aria-label={`Duplicate line ${index + 1}`}
                          title="Duplicate line"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(index, -1)}
                          disabled={index === 0}
                          className="grid h-6 w-6 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 disabled:pointer-events-none disabled:opacity-30"
                          aria-label={`Move line ${index + 1} up`}
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(index, 1)}
                          disabled={index === items.length - 1}
                          className="grid h-6 w-6 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 disabled:pointer-events-none disabled:opacity-30"
                          aria-label={`Move line ${index + 1} down`}
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="grid h-6 w-6 place-items-center rounded-md text-neutral-400 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Remove line ${index + 1}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-2 py-6 text-center">
                      <p className="text-[11px] text-neutral-500">No line items yet.</p>
                      <button
                        type="button"
                        onClick={addItem}
                        className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-300 bg-neutral-50/50 px-3 text-[10.5px] font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add line
                      </button>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {items.length > 0 ? (
            <button
              type="button"
              onClick={addItem}
              className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-neutral-300 bg-neutral-50/40 text-[10.5px] font-semibold text-neutral-600 transition-colors hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-900"
            >
              <Plus className="h-3.5 w-3.5" /> Add line
            </button>
          ) : null}

          <div className="mt-5 flex justify-end">
            <div className="w-full max-w-[310px] space-y-1.5 text-[11.5px]">
              <div className="flex items-center justify-between px-1">
                <span className="text-neutral-500">Subtotal</span>
                <span className="font-semibold tabular-nums text-neutral-900">
                  {formatMoney(subtotalCents, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <input
                  aria-label="Discount label"
                  value={discountLabel}
                  onChange={(event) => setDiscountLabel(event.target.value)}
                  placeholder="Discount"
                  maxLength={80}
                  className={cn(cellInput, "text-neutral-500")}
                />
                <div className="flex items-center gap-0.5">
                  <span className="text-neutral-500">−</span>
                  <input
                    aria-label="Discount amount"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={discount}
                    onChange={(event) => setDiscount(event.target.value)}
                    placeholder="0.00"
                    className={cn(cellInput, "w-[92px] text-right font-semibold")}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-1">
                  <input
                    aria-label="Tax label"
                    value={taxLabel}
                    onChange={(event) => setTaxLabel(event.target.value)}
                    placeholder="Tax"
                    maxLength={80}
                    className={cn(cellInput, "text-neutral-500")}
                  />
                  <div className="flex shrink-0 items-center gap-0.5">
                    <input
                      aria-label="Tax rate"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="100"
                      step="0.01"
                      value={taxRate}
                      onChange={(event) => setTaxRate(event.target.value)}
                      placeholder="0"
                      className={cn(cellInput, "w-[54px] text-right")}
                    />
                    <span className="text-neutral-500">%</span>
                  </div>
                </div>
                <span className="w-[92px] text-right font-semibold tabular-nums text-neutral-900">
                  {formatMoney(taxCents, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-neutral-200 px-1 pt-2.5 text-[17px] font-bold text-neutral-900">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(totalCents, currency)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 border-t border-neutral-200 pt-5 sm:grid-cols-2">
            <label className="block">
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-500">Notes</span>
              <textarea
                aria-label="Notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Thank you for your business. Payment details…"
                maxLength={3000}
                rows={3}
                className={cn(cellInput, "mt-1 resize-none text-[10.5px] leading-5")}
              />
            </label>
            <label className="block">
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-500">
                Payment terms
              </span>
              <textarea
                aria-label="Payment terms"
                value={terms}
                onChange={(event) => setTerms(event.target.value)}
                placeholder="Payment due within 14 days. Bank transfer details…"
                maxLength={3000}
                rows={3}
                className={cn(cellInput, "mt-1 resize-none text-[10.5px] leading-5")}
              />
            </label>
          </div>

          <div className="mt-5 border-t border-neutral-200 pt-4">
            <input
              aria-label="Footer line"
              value={footer}
              onChange={(event) => setFooter(event.target.value)}
              placeholder="Footer line (optional)"
              maxLength={600}
              className="w-full rounded-md border border-neutral-200 bg-neutral-50/50 px-2 py-1.5 text-center text-[10px] font-medium text-neutral-600 outline-none transition-colors placeholder:text-neutral-400 hover:bg-neutral-50 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/10"
            />
          </div>
        </div>
      </article>

      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/invoices/${invoice.id}`}
          onClick={guardLeave}
          className="inline-flex h-10 items-center rounded-xl px-3 text-[12px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
        >
          Cancel
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/invoices/${invoice.id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center rounded-xl border border-border bg-surface px-3.5 text-[12px] font-semibold text-text transition-colors hover:bg-surface-2"
          >
            Open saved invoice ↗
          </Link>
          <Button type="submit" loading={pending} className="gap-2">
            <Save className="h-4 w-4" /> Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}
