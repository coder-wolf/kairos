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
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import {
  InvoiceDocument,
  type InvoiceDocumentData,
} from "@/components/invoices/invoice-document";
import {
  CURRENCIES,
  centsToDollarInput,
  dollarsToCents,
  formatMoney,
} from "@/lib/billing-rates";
import { invoiceTemplateLabel } from "@/lib/invoice-templates";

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

function previewDate(value: string) {
  const parsed = new Date(`${value}T12:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function EditorSection({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          <h2 className="text-[12px] font-bold tracking-tight">{title}</h2>
          {description ? <p className="mt-0.5 text-[10.5px] leading-4 text-muted">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="space-y-3 p-4">{children}</div>
    </section>
  );
}

export function InvoiceEditor({
  invoice,
  workspaceName,
}: {
  invoice: EditorInvoice;
  workspaceName: string;
}) {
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

  const visiblePreviewBusinessName =
    businessName.trim().toLowerCase() === workspaceName.trim().toLowerCase() ? "" : businessName;

  const previewInvoice: InvoiceDocumentData = {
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
    clientName: clientName.trim() || "Client name",
    clientEmail: clientEmail || null,
    clientAddress: clientAddress || null,
    clientPhone: clientPhone || null,
    currency,
    issueDate: previewDate(issueDate),
    dueDate: previewDate(dueDate),
    notes: notes || null,
    terms: terms || null,
    footer: footer || null,
    discountLabel: discountLabel || null,
    discountCents,
    taxLabel: taxLabel || null,
    taxRateBps,
    taxCents,
    subtotalCents,
    totalCents,
    items: items.map((item) => ({
      id: item.key,
      workDate: item.workDate || null,
      description: item.description.trim() || "Description",
      projectName: item.projectName.trim() || null,
      quantity: Number.isFinite(parseQuantity(item.quantity)) ? parseQuantity(item.quantity) : 0,
      hourlyRateCents: dollarsToCents(item.rate) ?? 0,
      amountCents: itemAmountCents(item),
    })),
  };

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
    <form onSubmit={submit} className="space-y-4">
      <header className="no-print sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface/95 px-4 py-3 shadow-(--shadow-card) backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-3">
          <Link prefetch={false}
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
              Edit on the left; the A4 preview updates live on the right.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link prefetch={false}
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

      <div className="grid gap-5 xl:grid-cols-[minmax(0,430px)_minmax(0,1fr)] xl:items-start">
        <div className="min-w-0 space-y-4">
          <EditorSection
            title="Invoice details"
            description="Number, project name, dates, currency, and optional logo."
          >
            <div className="grid grid-cols-2 gap-3">
              <Field label="Invoice number">
                <Input value={number} onChange={(event) => setNumber(event.target.value)} maxLength={48} required />
              </Field>
              <Field label="Currency">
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
              label="Invoice project name"
              hint="Optional. Shown near the invoice title; each line has its own project label."
            >
              <Input
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                placeholder="Project or engagement name"
                maxLength={240}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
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
            <Field label="Logo or initials" hint="Optional. Leave blank for no logo.">
              <Input
                value={logo}
                onChange={(event) => setLogo(event.target.value)}
                maxLength={12}
                placeholder="e.g. SN or 🧾"
              />
            </Field>
          </EditorSection>

          <EditorSection
            title="Your business"
            description="Shown in the invoice header. Leave fields blank to hide them."
          >
            <Field label="Business name">
              <Input
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                maxLength={160}
                placeholder="Optional"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Business email">
                <Input
                  type="email"
                  value={businessEmail}
                  onChange={(event) => setBusinessEmail(event.target.value)}
                  maxLength={200}
                  placeholder="billing@business.com"
                />
              </Field>
              <Field label="Phone">
                <Input value={businessPhone} onChange={(event) => setBusinessPhone(event.target.value)} maxLength={80} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Website">
                <Input
                  value={businessWebsite}
                  onChange={(event) => setBusinessWebsite(event.target.value)}
                  maxLength={200}
                  placeholder="business.com"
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
          </EditorSection>

          <EditorSection title="Bill to" description="Client details shown on the invoice.">
            <Field label="Client name">
              <Input
                value={clientName}
                onChange={(event) => setClientName(event.target.value)}
                maxLength={160}
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Client email">
                <Input
                  type="email"
                  value={clientEmail}
                  onChange={(event) => setClientEmail(event.target.value)}
                  maxLength={200}
                  placeholder="billing@client.com"
                />
              </Field>
              <Field label="Phone">
                <Input value={clientPhone} onChange={(event) => setClientPhone(event.target.value)} maxLength={80} />
              </Field>
            </div>
            <Field label="Client address">
              <Textarea
                value={clientAddress}
                onChange={(event) => setClientAddress(event.target.value)}
                maxLength={800}
                placeholder={"Street address\nCity, State ZIP"}
                className="min-h-20"
              />
            </Field>
          </EditorSection>

          <EditorSection
            title="Line items"
            description="Edit tracked time, add custom lines, duplicate, reorder, or remove."
            action={
              <Button type="button" variant="outline" size="sm" onClick={addItem} className="gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Add line
              </Button>
            }
          >
            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                <p className="text-[12px] font-semibold">No line items yet</p>
                <p className="mt-1 text-[10.5px] text-muted">Add your first line item to build the invoice.</p>
              </div>
            ) : null}
            {items.map((item, index) => (
              <div key={item.key} className="rounded-xl border border-border bg-surface-2/30 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">
                    Line {index + 1}
                  </p>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => duplicateItem(item)}
                      className="grid h-7 w-7 place-items-center rounded-md text-muted-2 hover:bg-surface-2 hover:text-text"
                      aria-label={`Duplicate line ${index + 1}`}
                      title="Duplicate line"
                    >
                      <Copy className="h-3.5 w-3.5" />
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
                <div className="mt-2 space-y-3">
                  <Field label="Description">
                    <Input
                      value={item.description}
                      onChange={(event) => updateItem(item.key, { description: event.target.value })}
                      placeholder="Design work, consulting, flat fee…"
                      maxLength={240}
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Project label">
                      <Input
                        value={item.projectName}
                        onChange={(event) => updateItem(item.key, { projectName: event.target.value })}
                        placeholder="Client A / Website"
                        maxLength={240}
                      />
                    </Field>
                    <Field label="Work date">
                      <Input
                        type="date"
                        value={item.workDate}
                        onChange={(event) => updateItem(item.key, { workDate: event.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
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
                    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-right">
                      <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2">Amount</p>
                      <p className="mt-0.5 text-[13px] font-extrabold tabular-nums">
                        {formatMoney(itemAmountCents(item), currency)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {items.length > 0 ? (
              <button
                type="button"
                onClick={addItem}
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border text-[11px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                <Plus className="h-3.5 w-3.5" /> Add another line
              </button>
            ) : null}
          </EditorSection>

          <EditorSection
            title="Tax & discount"
            description="Discount comes off the subtotal, then tax applies."
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-3 rounded-xl border border-border bg-surface-2/30 p-3">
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
              <div className="space-y-3 rounded-xl border border-border bg-surface-2/30 p-3">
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
          </EditorSection>

          <EditorSection
            title="Notes & terms"
            description="Shown below the totals on the invoice."
          >
            <Field label="Notes">
              <Textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Thank you for your business. Payment details…"
                maxLength={3000}
                className="min-h-20"
              />
            </Field>
            <Field label="Payment terms">
              <Textarea
                value={terms}
                onChange={(event) => setTerms(event.target.value)}
                placeholder="Payment due within 14 days. Bank transfer details…"
                maxLength={3000}
                className="min-h-20"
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
          </EditorSection>
        </div>

        <div className="min-w-0 xl:sticky xl:top-32 xl:self-start">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">
              A4 preview · live
            </p>
            <p className="text-[10px] font-medium text-muted-2">
              {invoiceTemplateLabel(invoice.template)}
            </p>
          </div>
          <InvoiceDocument invoice={previewInvoice} visibleBusinessName={visiblePreviewBusinessName} />
        </div>
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link prefetch={false}
          href={`/invoices/${invoice.id}`}
          onClick={guardLeave}
          className="inline-flex h-10 items-center rounded-xl px-3 text-[12px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
        >
          Cancel
        </Link>
        <div className="flex items-center gap-2">
          <Link prefetch={false}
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
