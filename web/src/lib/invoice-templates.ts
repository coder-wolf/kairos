export const INVOICE_TEMPLATES = [
  {
    value: "classic",
    label: "Classic",
    description: "Traditional serif invoice with a centered title and booktabs rules.",
  },
  {
    value: "letterhead",
    label: "Letterhead",
    description: "Formal letterhead layout with a centered business header and double rule.",
  },
  {
    value: "executive",
    label: "Executive",
    description: "Corporate layout with a compact header bar and structured summary.",
  },
  {
    value: "modern",
    label: "Modern",
    description: "Contemporary invoice with a structured header band.",
  },
  {
    value: "consultant",
    label: "Consultant",
    description: "Professional-services invoice with a prominent engagement and amount-due panel.",
  },
  {
    value: "detailed",
    label: "Detailed",
    description: "Itemized time layout with separate date and project columns.",
  },
  {
    value: "ledger",
    label: "Ledger",
    description: "Accounting-style ruled invoice with a remittance slip.",
  },
  {
    value: "minimal",
    label: "Minimal",
    description: "Clean, spacious sans-serif invoice with minimal rules.",
  },
  {
    value: "compact",
    label: "Compact",
    description: "Dense, space-efficient layout for shorter invoices.",
  },
] as const;

export type InvoiceTemplate = (typeof INVOICE_TEMPLATES)[number]["value"];

export const INVOICE_TEMPLATE_VALUES = INVOICE_TEMPLATES.map((template) => template.value) as InvoiceTemplate[];

export function normalizeInvoiceTemplate(value: string | null | undefined): InvoiceTemplate {
  return INVOICE_TEMPLATE_VALUES.includes(value as InvoiceTemplate)
    ? (value as InvoiceTemplate)
    : "classic";
}

export function invoiceTemplateLabel(value: string | null | undefined) {
  const normalized = normalizeInvoiceTemplate(value);
  return INVOICE_TEMPLATES.find((template) => template.value === normalized)?.label ?? "Classic";
}
