"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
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

type EditorInvoice = {
  id: string;
  number: string;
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

const SECTIONS = [
  { id: "invoice-details", step: 1, label: "Details" },
  { id: "business-details", step: 2, label: "Your business" },
  { id: "client-details", step: 3, label: "Bill to" },
  { id: "line-items", step: 4, label: "Line items" },
  { id: "tax-discount", step: 5, label: "Tax & discount" },
  { id: "notes-terms", step: 6, label: "Notes & terms" },
] as const;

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

function SectionHeader({
  step,
  title,
  description,
  action,
}: {
  step: number;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-soft text-[10px] font-extrabold text-primary">
          {step}
        </span>
        <div>
          <h2 className="text-sm font-bold tracking-tight">{title}</h2>
          <p className="mt-0.5 text-[11px] leading-4 text-muted">{description}</p>
        </div>
      </div>
      {action}
    </div>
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

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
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

  const errorMessage = error ? (
    <p className="rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
      {error}
    </p>
  ) : null;

  return (
    <form onSubmit={submit} className="space-y-5">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link
            href={`/invoices/${invoice.id}`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to invoice
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] md:text-[34px]">
              Edit invoice<span className="text-primary">.</span>
            </h1>
            <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[10px] font-bold text-muted">
              {number || "No number"}
            </span>
            {dirty ? (
              <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-[10px] font-bold text-warning">
                Unsaved changes
              </span>
            ) : null}
          </div>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
            Change any field below. Your edits stay local until you save, and the summary updates as you type.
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

      <nav
        aria-label="Invoice editor sections"
        className="card sticky top-16 z-10 flex flex-wrap items-center gap-1 p-2 shadow-(--shadow-card)"
      >
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToSection(section.id)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <span className="grid h-4 w-4 place-items-center rounded-full bg-surface-2 text-[9px] font-bold text-muted-2">
              {section.step}
            </span>
            {section.label}
          </button>
        ))}
        <span className="ml-auto hidden px-2 text-[10px] font-medium text-muted-2 sm:block">
          Jump to a section
        </span>
      </nav>

      {errorMessage}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section id="invoice-details" className="card scroll-mt-32 overflow-hidden">
            <SectionHeader
              step={1}
              title="Invoice details"
              description="The number, dates, currency, and project label shown on the invoice."
            />
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Invoice number">
                  <Input value={number} onChange={(event) => setNumber(event.target.value)} maxLength={48} required />
                </Field>
                <div className="sm:col-span-2">
                  <Field
                    label="Invoice project name"
                    hint="Optional. Shown near the invoice title. Each line item also has its own project label below."
                  >
                    <Input
                      value={projectName}
                      onChange={(event) => setProjectName(event.target.value)}
                      placeholder="Project or engagement name"
                      maxLength={240}
                    />
                  </Field>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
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
                <Field label="Currency" hint="Saved with the invoice.">
                  <Select value={currency} onChange={(event) => setCurrency(event.target.value)}>
                    {CURRENCIES.map((entry) => (
                      <option key={entry.code} value={entry.code}>
                        {entry.code} · {entry.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field
                label="Logo or initials"
                hint="Optional short mark shown at the top of the invoice. Leave blank to show no logo."
              >
                <Input
                  value={logo}
                  onChange={(event) => setLogo(event.target.value)}
                  maxLength={12}
                  placeholder="e.g. SN or 🧾"
                  className="sm:max-w-[220px]"
                />
              </Field>
            </div>
          </section>

          <section id="business-details" className="card scroll-mt-32 overflow-hidden">
            <SectionHeader
              step={2}
              title="Your business"
              description="Shown in the invoice header. Leave fields blank if you don't want them displayed."
            />
            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Business name">
                  <Input
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    maxLength={160}
                    placeholder="Optional"
                  />
                </Field>
                <Field label="Business email">
                  <Input
                    type="email"
                    value={businessEmail}
                    onChange={(event) => setBusinessEmail(event.target.value)}
                    maxLength={200}
                    placeholder="billing@yourbusiness.com"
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
                    placeholder="yourbusiness.com"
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
                  placeholder={"Street address\nCity, State ZIP"}
                  className="min-h-20"
                />
              </Field>
            </div>
          </section>

          <section id="client-details" className="card scroll-mt-32 overflow-hidden">
            <SectionHeader step={3} title="Bill to" description="The client or company receiving this invoice." />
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
                    placeholder="billing@client.com"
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
                  placeholder={"Street address\nCity, State ZIP"}
                  className="min-h-20"
                />
              </Field>
            </div>
          </section>

          <section id="line-items" className="card scroll-mt-32 overflow-hidden">
            <SectionHeader
              step={4}
              title="Line items"
              description="Edit tracked entries, add custom or flat-fee lines, duplicate, reorder, or remove them."
              action={
                <Button type="button" variant="outline" size="sm" onClick={addItem} className="gap-1.5">
                  <Plus className="h-3.5 w-3.5" /> Add line
                </Button>
              }
            />
            <div className="space-y-3 p-4">
              {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                  <p className="text-[12px] font-semibold">No line items yet</p>
                  <p className="mt-1 text-[10.5px] text-muted">Add your first line item to build the invoice.</p>
                  <Button type="button" variant="outline" size="sm" onClick={addItem} className="mt-3 gap-1.5">
                    <Plus className="h-3.5 w-3.5" /> Add line
                  </Button>
                </div>
              ) : null}
              {items.map((item, index) => (
                <div key={item.key} className="rounded-xl border border-border bg-surface-2/30 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">
                      Line {index + 1}
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => duplicateItem(item)}
                        className="inline-flex h-7 items-center rounded-md px-2 text-[10px] font-semibold text-muted hover:bg-surface-2 hover:text-text"
                        aria-label={`Duplicate line ${index + 1}`}
                      >
                        Duplicate
                      </button>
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
                    <Field label="Project label" hint="Shown in the invoice's Project column.">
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
                        placeholder="1"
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
                        placeholder="0.00"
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
              {items.length > 0 ? (
                <button
                  type="button"
                  onClick={addItem}
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border text-[11px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
                >
                  <Plus className="h-3.5 w-3.5" /> Add another line
                </button>
              ) : null}
            </div>
          </section>

          <section id="tax-discount" className="card scroll-mt-32 overflow-hidden">
            <SectionHeader
              step={5}
              title="Tax & discount"
              description="Optional. Discount comes off the subtotal, then tax is calculated on the remaining amount."
            />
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
                <Field label={`Amount (${currency})`} hint="Leave blank or 0 for no discount.">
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
                <Field label="Rate (%)" hint="Leave blank or 0 for no tax.">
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

          <section id="notes-terms" className="card scroll-mt-32 overflow-hidden">
            <SectionHeader
              step={6}
              title="Notes & terms"
              description="Optional payment instructions, terms, or closing line shown below the totals."
            />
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
        </div>

        <div className="space-y-4 xl:sticky xl:top-32 xl:self-start">
          <section className="card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold tracking-tight">Summary</h2>
                {dirty ? (
                  <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-warning">
                    Unsaved
                  </span>
                ) : (
                  <span className="rounded-full bg-success-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-success">
                    Saved
                  </span>
                )}
              </div>
              <p className="mt-1 truncate text-[11px] text-muted">
                {number || "Invoice"} · {clientName || "No client"}
              </p>
            </div>
            <dl className="space-y-2.5 p-5 text-[12px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Line items</dt>
                <dd className="font-semibold tabular-nums">{items.length}</dd>
              </div>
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
            {error ? <div className="px-4 pb-4">{errorMessage}</div> : null}
            <div className="space-y-2 border-t border-border p-4">
              <Button type="submit" loading={pending} className="w-full gap-2">
                <Save className="h-4 w-4" /> Save changes
              </Button>
              <Link
                href={`/invoices/${invoice.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 items-center justify-center rounded-xl border border-border bg-surface text-[11px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                Open saved invoice ↗
              </Link>
              <Link
                href={`/invoices/${invoice.id}`}
                className="flex h-9 items-center justify-center rounded-xl text-[11px] font-semibold text-muted hover:bg-surface-2 hover:text-text"
              >
                Back to invoice
              </Link>
            </div>
          </section>

          <div className="rounded-2xl border border-border bg-surface/60 p-4 text-[10.5px] leading-5 text-muted">
            <strong className="font-semibold text-text">Tip:</strong> business details and terms are saved on this
            invoice and carry forward as defaults for your next invoice.
          </div>
        </div>
      </div>
    </form>
  );
}
