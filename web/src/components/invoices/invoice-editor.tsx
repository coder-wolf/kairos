"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  FileText,
  Palette,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { saveInvoice } from "@/app/actions/invoices";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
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
  accentColor: string;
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

const TEMPLATE_OPTIONS = [
  { value: "classic", label: "Classic", description: "Structured with an accent top rule." },
  { value: "modern", label: "Modern", description: "Bold color header band." },
  { value: "minimal", label: "Minimal", description: "Quiet, monochrome, typography-first." },
] as const;

const ACCENT_PRESETS = [
  "#f97316",
  "#0ea5e9",
  "#6366f1",
  "#10b981",
  "#f43f5e",
  "#111827",
];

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

export function InvoiceEditor({ invoice }: { invoice: EditorInvoice }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  const [number, setNumber] = React.useState(invoice.number);
  const [template, setTemplate] = React.useState(invoice.template);
  const [accentColor, setAccentColor] = React.useState(invoice.accentColor);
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
        template,
        accentColor,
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
    <form onSubmit={submit} className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Link
            href={`/invoices/${invoice.id}`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to invoice
          </Link>
          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-2">Make it yours</p>
          <h1 className="mt-1 text-[28px] font-extrabold leading-tight tracking-[-0.04em] md:text-[34px]">
            Customize invoice<span className="text-primary">.</span>
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
            Edit every field, line item, color, template, tax, discount, and note. Changes are saved atomically.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/invoices/${invoice.id}`}
            className="inline-flex h-10 items-center rounded-xl px-3 text-[12px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            Cancel
          </Link>
          <Button type="submit" loading={pending} className="gap-2">
            <Save className="h-4 w-4" /> Save invoice
          </Button>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-5">
          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold tracking-tight">Invoice basics</h2>
              </div>
              <p className="mt-1 text-[11px] text-muted">Number, dates, currency, and status-independent details.</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Invoice number">
                  <Input value={number} onChange={(event) => setNumber(event.target.value)} maxLength={48} required />
                </Field>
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
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Currency" hint="Invoice amounts stay in the currency saved here.">
                  <Select value={currency} onChange={(event) => setCurrency(event.target.value)}>
                    {CURRENCIES.map((entry) => (
                      <option key={entry.code} value={entry.code}>
                        {entry.code} · {entry.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Logo / mark" hint="An emoji, initials, or short mark shown on the invoice.">
                  <Input value={logo} onChange={(event) => setLogo(event.target.value)} maxLength={12} placeholder="🧾" />
                </Field>
              </div>
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold tracking-tight">Design</h2>
              </div>
              <p className="mt-1 text-[11px] text-muted">Pick a layout and accent color for the invoice document.</p>
            </div>
            <div className="space-y-4 p-5">
              <Field label="Template">
                <div className="grid gap-2 sm:grid-cols-3">
                  {TEMPLATE_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTemplate(option.value)}
                      className={cn(
                        "rounded-xl border p-3 text-left transition-colors",
                        template === option.value
                          ? "border-primary bg-primary-soft"
                          : "border-border bg-surface hover:bg-surface-2",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-bold">{option.label}</span>
                        {template === option.value ? <Check className="h-3.5 w-3.5 text-primary" /> : null}
                      </span>
                      <span className="mt-1 block text-[10px] leading-4 text-muted">{option.description}</span>
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Accent color">
                <div className="flex flex-wrap items-center gap-2.5">
                  {ACCENT_PRESETS.map((color) => {
                    const active = accentColor.toLowerCase() === color.toLowerCase();
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setAccentColor(color)}
                        aria-label={`Use accent ${color}`}
                        aria-pressed={active}
                        className={cn(
                          "grid h-9 w-9 place-items-center rounded-full border-2 transition-transform",
                          active ? "scale-110 border-text" : "border-transparent hover:scale-105",
                        )}
                        style={{ background: color }}
                      >
                        {active ? <Check className="h-4 w-4 text-white drop-shadow" /> : null}
                      </button>
                    );
                  })}
                  <label className="ml-1 inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface px-3 text-[11px] font-semibold text-muted hover:bg-surface-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(event) => setAccentColor(event.target.value)}
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                      aria-label="Custom accent color"
                    />
                    {accentColor.toUpperCase()}
                  </label>
                </div>
              </Field>
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-bold tracking-tight">From</h2>
              <p className="mt-1 text-[11px] text-muted">Your business details shown in the invoice header.</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Business name">
                  <Input
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    maxLength={160}
                    required
                  />
                </Field>
                <Field label="Business email">
                  <Input
                    type="email"
                    value={businessEmail}
                    onChange={(event) => setBusinessEmail(event.target.value)}
                    maxLength={200}
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Phone">
                  <Input value={businessPhone} onChange={(event) => setBusinessPhone(event.target.value)} maxLength={80} />
                </Field>
                <Field label="Website">
                  <Input
                    value={businessWebsite}
                    onChange={(event) => setBusinessWebsite(event.target.value)}
                    maxLength={200}
                  />
                </Field>
                <Field label="Tax / business ID">
                  <Input value={businessTaxId} onChange={(event) => setBusinessTaxId(event.target.value)} maxLength={80} />
                </Field>
              </div>
              <Field label="Business address">
                <Textarea
                  value={businessAddress}
                  onChange={(event) => setBusinessAddress(event.target.value)}
                  maxLength={800}
                  className="min-h-20"
                />
              </Field>
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-bold tracking-tight">Bill to</h2>
              <p className="mt-1 text-[11px] text-muted">Client details shown in the invoice.</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Client name">
                  <Input
                    value={clientName}
                    onChange={(event) => setClientName(event.target.value)}
                    maxLength={160}
                    required
                  />
                </Field>
                <Field label="Client email">
                  <Input
                    type="email"
                    value={clientEmail}
                    onChange={(event) => setClientEmail(event.target.value)}
                    maxLength={200}
                  />
                </Field>
              </div>
              <Field label="Client phone">
                <Input value={clientPhone} onChange={(event) => setClientPhone(event.target.value)} maxLength={80} />
              </Field>
              <Field label="Client address">
                <Textarea
                  value={clientAddress}
                  onChange={(event) => setClientAddress(event.target.value)}
                  maxLength={800}
                  className="min-h-20"
                />
              </Field>
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-sm font-bold tracking-tight">Line items</h2>
                <p className="mt-1 text-[11px] text-muted">
                  Edit tracked entries, add flat-fee or custom lines, remove lines, or reorder them.
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addItem} className="gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Add line
              </Button>
            </div>
            <div className="space-y-3 p-4">
              {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                  <p className="text-[12px] font-semibold">No line items</p>
                  <p className="mt-1 text-[10.5px] text-muted">Add a custom line to start building this invoice.</p>
                </div>
              ) : null}
              {items.map((item, index) => (
                <div key={item.key} className="rounded-xl border border-border bg-surface-2/30 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">
                      Line {index + 1}
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveItem(index, -1)}
                        disabled={index === 0}
                        className="grid h-7 w-7 place-items-center rounded-md text-muted-2 hover:bg-surface-2 hover:text-text disabled:pointer-events-none disabled:opacity-30"
                        aria-label={`Move line ${index + 1} up`}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(index, 1)}
                        disabled={index === items.length - 1}
                        className="grid h-7 w-7 place-items-center rounded-md text-muted-2 hover:bg-surface-2 hover:text-text disabled:pointer-events-none disabled:opacity-30"
                        aria-label={`Move line ${index + 1} down`}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="grid h-7 w-7 place-items-center rounded-md text-danger/80 hover:bg-danger-soft hover:text-danger"
                        aria-label={`Remove line ${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    <Field label="Description">
                      <Input
                        value={item.description}
                        onChange={(event) => updateItem(item.key, { description: event.target.value })}
                        placeholder="Design work, consulting, flat fee…"
                        maxLength={240}
                      />
                    </Field>
                    <Field label="Project / section" hint="Optional secondary line.">
                      <Input
                        value={item.projectName}
                        onChange={(event) => updateItem(item.key, { projectName: event.target.value })}
                        placeholder="Client A / Website"
                        maxLength={240}
                      />
                    </Field>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
                    <Field label="Work date" hint="Optional.">
                      <Input
                        type="date"
                        value={item.workDate}
                        onChange={(event) => updateItem(item.key, { workDate: event.target.value })}
                      />
                    </Field>
                    <Field label="Qty / hours">
                      <Input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        value={item.quantity}
                        onChange={(event) => updateItem(item.key, { quantity: event.target.value })}
                      />
                    </Field>
                    <Field label={`Rate (${currency})`}>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(event) => updateItem(item.key, { rate: event.target.value })}
                      />
                    </Field>
                    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-right sm:min-w-[112px]">
                      <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2">Amount</p>
                      <p className="mt-0.5 text-[14px] font-extrabold tabular-nums">
                        {formatMoney(itemAmountCents(item), currency)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-bold tracking-tight">Adjustments</h2>
              <p className="mt-1 text-[11px] text-muted">Optional discount and tax applied to the subtotal.</p>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-border bg-surface-2/30 p-4">
                <p className="text-[11px] font-bold">Discount</p>
                <Field label="Label">
                  <Input
                    value={discountLabel}
                    onChange={(event) => setDiscountLabel(event.target.value)}
                    placeholder="Discount"
                    maxLength={80}
                  />
                </Field>
                <Field label={`Amount (${currency})`}>
                  <Input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={discount}
                    onChange={(event) => setDiscount(event.target.value)}
                    placeholder="0.00"
                  />
                </Field>
              </div>
              <div className="space-y-3 rounded-xl border border-border bg-surface-2/30 p-4">
                <p className="text-[11px] font-bold">Tax</p>
                <Field label="Label">
                  <Input
                    value={taxLabel}
                    onChange={(event) => setTaxLabel(event.target.value)}
                    placeholder="VAT / Sales tax"
                    maxLength={80}
                  />
                </Field>
                <Field label="Rate (%)">
                  <Input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="100"
                    step="0.01"
                    value={taxRate}
                    onChange={(event) => setTaxRate(event.target.value)}
                    placeholder="0"
                  />
                </Field>
              </div>
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-bold tracking-tight">Notes & terms</h2>
              <p className="mt-1 text-[11px] text-muted">Payment instructions, terms, or a closing line.</p>
            </div>
            <div className="space-y-4 p-5">
              <Field label="Notes">
                <Textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Thank you for your business. Payment details…"
                  maxLength={3000}
                  className="min-h-24"
                />
              </Field>
              <Field label="Payment terms">
                <Textarea
                  value={terms}
                  onChange={(event) => setTerms(event.target.value)}
                  placeholder="Payment due within 14 days. Bank transfer details…"
                  maxLength={3000}
                  className="min-h-24"
                />
              </Field>
              <Field label="Footer line">
                <Input
                  value={footer}
                  onChange={(event) => setFooter(event.target.value)}
                  placeholder="Thank you for your business."
                  maxLength={600}
                />
              </Field>
            </div>
          </section>

          {error ? (
            <p className="rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
              {error}
            </p>
          ) : null}
        </div>

        <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-bold tracking-tight">Live total</h2>
              <p className="mt-1 text-[11px] text-muted">{number || "Invoice"}</p>
            </div>
            <dl className="space-y-2.5 p-5 text-[12px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-semibold tabular-nums">{formatMoney(subtotalCents, currency)}</dd>
              </div>
              {discountCents > 0 ? (
                <div className="flex items-center justify-between">
                  <dt className="text-muted">{discountLabel || "Discount"}</dt>
                  <dd className="font-semibold tabular-nums text-danger">
                    −{formatMoney(discountCents, currency)}
                  </dd>
                </div>
              ) : null}
              {taxCents > 0 ? (
                <div className="flex items-center justify-between">
                  <dt className="text-muted">
                    {taxLabel || "Tax"} ({taxRate || 0}%)
                  </dt>
                  <dd className="font-semibold tabular-nums">{formatMoney(taxCents, currency)}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-[15px] font-extrabold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatMoney(totalCents, currency)}</dd>
              </div>
            </dl>
            <div className="border-t border-border p-4">
              <Button type="submit" loading={pending} className="w-full gap-2">
                <Save className="h-4 w-4" /> Save changes
              </Button>
              <Link
                href={`/invoices/${invoice.id}`}
                className="mt-2 flex h-9 items-center justify-center rounded-xl text-[11px] font-semibold text-muted hover:bg-surface-2 hover:text-text"
              >
                Back to invoice
              </Link>
            </div>
          </section>

          <div className="rounded-2xl border border-border bg-surface/60 p-4 text-[10.5px] leading-5 text-muted">
            <strong className="font-semibold text-text">Tip:</strong> every field here is saved on the invoice, so you
            can reuse one invoice style as a starting point for the next one.
          </div>
        </div>
      </div>
    </form>
  );
}
