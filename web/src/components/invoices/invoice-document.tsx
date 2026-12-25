import { formatHourlyRate, formatMoney } from "@/lib/billing-rates";
import { normalizeInvoiceTemplate } from "@/lib/invoice-templates";
import { cn } from "@/lib/utils";

export type InvoiceDocumentItem = {
  id: string;
  workDate: string | null;
  description: string;
  projectName: string | null;
  quantity: number;
  hourlyRateCents: number;
  amountCents: number;
};

export type InvoiceDocumentData = {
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
  issueDate: Date;
  dueDate: Date;
  notes: string | null;
  terms: string | null;
  footer: string | null;
  discountLabel: string | null;
  discountCents: number;
  taxLabel: string | null;
  taxRateBps: number;
  taxCents: number;
  subtotalCents: number;
  totalCents: number;
  items: InvoiceDocumentItem[];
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
  inverted = false,
  centered = false,
  showName = true,
}: {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  address?: string | null;
  taxId?: string | null;
  inverted?: boolean;
  centered?: boolean;
  showName?: boolean;
}) {
  const hasDetails = Boolean(name || email || phone || website || address || taxId);
  if (!hasDetails) return null;
  return (
    <div className={cn(centered && "text-center")}>
      {name && showName ? (
        <p
          className={cn(
            "text-[17px] font-bold tracking-[-0.01em]",
            inverted ? "text-white" : "text-neutral-900",
          )}
        >
          {name}
        </p>
      ) : null}
      <div
        className={cn(
          "mt-1.5 space-y-0.5 text-[12.5px] leading-4",
          inverted ? "text-white opacity-75" : "text-neutral-600",
        )}
      >
        {address ? <p className="whitespace-pre-line">{address}</p> : null}
        {email ? <p>{email}</p> : null}
        {phone ? <p>{phone}</p> : null}
        {website ? <p>{website}</p> : null}
        {taxId ? <p>Tax / ID: {taxId}</p> : null}
      </div>
    </div>
  );
}

function Logo({
  invoice,
  inverted = false,
  small = false,
}: {
  invoice: InvoiceDocumentData;
  inverted?: boolean;
  small?: boolean;
}) {
  if (!invoice.logo) return null;
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-md border text-[17px] font-bold",
        small ? "h-8 w-8 text-[13px]" : "h-10 w-10",
        inverted
          ? "border-current text-white"
          : "border-neutral-200 bg-neutral-50 text-neutral-700",
      )}
    >
      {invoice.logo}
    </span>
  );
}

function ClientBlock({ invoice, label = "Bill to" }: { invoice: InvoiceDocumentData; label?: string }) {
  return (
    <div>
      <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-neutral-500">{label}</p>
      <div className="mt-2">
        <ContactBlock
          name={invoice.clientName}
          email={invoice.clientEmail}
          phone={invoice.clientPhone}
          address={invoice.clientAddress}
        />
      </div>
    </div>
  );
}

function ItemsTable({
  invoice,
  currency,
  detailed = false,
  dense = false,
  ruled = false,
}: {
  invoice: InvoiceDocumentData;
  currency: string;
  detailed?: boolean;
  dense?: boolean;
  ruled?: boolean;
}) {
  const cellY = dense ? "py-2" : "py-3.5";
  if (detailed) {
    return (
      <div className="mt-6">
        <table className="w-full table-fixed border-collapse text-[12.5px] sm:text-[12.5px]">
          <thead>
            <tr className="border-t border-neutral-900 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-neutral-700 sm:text-[10px] sm:tracking-[0.12em]">
              <th className="hidden w-[86px] px-1.5 py-2.5 text-left sm:table-cell sm:px-2">Date</th>
              <th className="px-1.5 py-2.5 text-left sm:px-2">Description</th>
              <th className="hidden w-[120px] px-1.5 py-2.5 text-left sm:table-cell sm:px-2">Project</th>
              <th className="w-[42px] px-1 py-2.5 text-right sm:w-[58px] sm:px-2">Qty</th>
              <th className="w-[64px] px-1 py-2.5 text-right sm:w-[88px] sm:px-2">Rate</th>
              <th className="w-[78px] px-1 py-2.5 text-right sm:w-[98px] sm:px-2">Amount</th>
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
                  <td className="hidden whitespace-nowrap px-1.5 py-2.5 align-top text-neutral-500 sm:table-cell sm:px-2 sm:py-3">
                    {workDateLabel(item.workDate)}
                  </td>
                  <td className="break-words px-1.5 py-2.5 align-top font-semibold text-neutral-900 sm:px-2 sm:py-3">
                    <p>{item.description}</p>
                    {meta.length > 0 ? (
                      <p className="mt-0.5 text-[10.5px] font-normal text-neutral-500 sm:hidden">
                        {meta.join(" · ")}
                      </p>
                    ) : null}
                  </td>
                  <td className="hidden break-words px-1.5 py-2.5 align-top text-neutral-600 sm:table-cell sm:px-2 sm:py-3">
                    {item.projectName || "—"}
                  </td>
                  <td className="whitespace-nowrap px-1 py-2.5 text-right align-top tabular-nums text-neutral-700 sm:px-2 sm:py-3">
                    {formatQuantity(item.quantity)}
                  </td>
                  <td className="whitespace-nowrap px-1 py-2.5 text-right align-top tabular-nums text-neutral-600 sm:px-2 sm:py-3">
                    {formatHourlyRate(item.hourlyRateCents, currency)}
                  </td>
                  <td className="whitespace-nowrap px-1 py-2.5 text-right align-top font-semibold tabular-nums text-neutral-900 sm:px-2 sm:py-3">
                    {formatMoney(item.amountCents, currency)}
                  </td>
                </tr>
              );
            })}
            {invoice.items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-500">
                  No line items yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
        <div className="border-t border-neutral-900" />
      </div>
    );
  }

  return (
    <div className={cn("mt-6", ruled && "border border-neutral-900")}>
      <table className={cn("w-full table-fixed border-collapse", dense ? "text-[12.5px] sm:text-[12.5px]" : "text-[12.5px] sm:text-[13px]")}>
        <thead>
          <tr className="border-t border-neutral-900 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-neutral-700 sm:text-[10.5px] sm:tracking-[0.14em]">
            <th className="px-1.5 py-2.5 text-left sm:px-2">Description</th>
            <th className="w-[46px] px-1 py-2.5 text-right sm:w-[90px] sm:px-2">Qty / hrs</th>
            <th className="w-[68px] px-1 py-2.5 text-right sm:w-[110px] sm:px-2">Rate</th>
            <th className="w-[80px] px-1 py-2.5 text-right sm:w-[120px] sm:px-2">Amount</th>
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
                <td className={cn("break-words px-1.5 align-top sm:px-2", cellY)}>
                  <p className="font-semibold text-neutral-900">{item.description}</p>
                  {meta.length > 0 ? (
                    <p className="mt-0.5 text-[10.5px] text-neutral-500 sm:text-[12.5px]">{meta.join(" · ")}</p>
                  ) : null}
                </td>
                <td className={cn("whitespace-nowrap px-1 text-right align-top tabular-nums text-neutral-700 sm:px-2", cellY)}>
                  {formatQuantity(item.quantity)}
                </td>
                <td className={cn("whitespace-nowrap px-1 text-right align-top tabular-nums text-neutral-600 sm:px-2", cellY)}>
                  {formatHourlyRate(item.hourlyRateCents, currency)}
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap px-1 text-right align-top font-semibold tabular-nums text-neutral-900 sm:px-2",
                    cellY,
                  )}
                >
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
      {ruled ? null : <div className="border-t border-neutral-900" />}
    </div>
  );
}

function TotalsBlock({
  invoice,
  currency,
  boxed = false,
  dense = false,
  square = false,
}: {
  invoice: InvoiceDocumentData;
  currency: string;
  boxed?: boolean;
  dense?: boolean;
  square?: boolean;
}) {
  return (
    <div className={cn("flex justify-end", dense ? "mt-4" : "mt-6")}>
      <div
        className={cn(
          "w-full max-w-[300px] space-y-2",
          dense ? "text-[12.5px]" : "text-[13.5px]",
          boxed && !square && "rounded-lg border border-neutral-200 bg-neutral-50 p-4",
          boxed && square && "border border-neutral-900 bg-neutral-50 p-4",
        )}
      >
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
        <div
          className={cn(
            "flex items-center justify-between border-t border-neutral-200 pt-2.5 font-bold text-neutral-900",
            dense ? "text-[17px]" : "text-[20px]",
          )}
        >
          <span>Total</span>
          <span className="tabular-nums">{formatMoney(invoice.totalCents, currency)}</span>
        </div>
      </div>
    </div>
  );
}

function NotesAndTerms({ invoice, dense = false }: { invoice: InvoiceDocumentData; dense?: boolean }) {
  const hasNotes = Boolean(invoice.notes || invoice.terms);
  if (!hasNotes && !invoice.footer) return null;
  return (
    <>
      {hasNotes ? (
        <div
          className={cn(
            "grid gap-5 border-t border-neutral-200 sm:grid-cols-2",
            dense ? "mt-5 pt-4" : "mt-8 pt-6",
          )}
        >
          {invoice.notes ? (
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-neutral-500">Notes</p>
              <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-5 text-neutral-600">
                {invoice.notes}
              </p>
            </div>
          ) : null}
          {invoice.terms ? (
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-neutral-500">Payment terms</p>
              <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-5 text-neutral-600">
                {invoice.terms}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
      {invoice.footer ? (
        <p className="mt-8 border-t border-neutral-200 pt-4 text-center text-[12.5px] font-medium text-neutral-500">
          {invoice.footer}
        </p>
      ) : null}
    </>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-neutral-500">{label}</dt>
      <dd className="text-right font-semibold text-neutral-900">{value}</dd>
    </>
  );
}

export function InvoiceDocument({
  invoice,
  visibleBusinessName,
}: {
  invoice: InvoiceDocumentData;
  visibleBusinessName: string;
}) {
  const template = normalizeInvoiceTemplate(invoice.template);
  const currency = invoice.currency;
  const hasBusinessDetails = Boolean(
    visibleBusinessName ||
      invoice.businessEmail ||
      invoice.businessPhone ||
      invoice.businessWebsite ||
      invoice.businessAddress ||
      invoice.businessTaxId,
  );
  const business = (
    <ContactBlock
      name={visibleBusinessName}
      email={invoice.businessEmail}
      phone={invoice.businessPhone}
      website={invoice.businessWebsite}
      address={invoice.businessAddress}
      taxId={invoice.businessTaxId}
    />
  );
  const wrapperClass =
    "invoice-document invoice-latex invoice-sheet mx-auto w-[210mm] max-w-full aspect-[210/297] bg-white p-[14mm] text-neutral-900 border border-neutral-200 shadow-xl max-[840px]:aspect-auto max-[840px]:px-[18px] max-[840px]:py-[24px]";

  if (template === "letterhead") {
    return (
      <article className={wrapperClass}>
        <div>
          <div className="flex flex-col items-center text-center">
            {invoice.logo ? (
              <div className="mb-2.5">
                <Logo invoice={invoice} small />
              </div>
            ) : null}
            {visibleBusinessName ? (
              <p className="text-[24px] font-bold uppercase tracking-[0.12em] text-neutral-900">
                {visibleBusinessName}
              </p>
            ) : null}
            {hasBusinessDetails ? (
              <div className="mt-2 max-w-[540px] text-[12.5px] leading-5 text-neutral-600">
                {invoice.businessAddress ? (
                  <p className="whitespace-pre-line">{invoice.businessAddress}</p>
                ) : null}
                {[invoice.businessEmail, invoice.businessPhone, invoice.businessWebsite, invoice.businessTaxId]
                  .filter(Boolean).length > 0 ? (
                  <p>
                    {[invoice.businessEmail, invoice.businessPhone, invoice.businessWebsite, invoice.businessTaxId]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
              </div>
            ) : null}
            <div className="mt-5 w-full space-y-1">
              <div className="border-t border-neutral-700" />
              <div className="border-t border-neutral-700" />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <ClientBlock invoice={invoice} />
            <div className="sm:text-right">
              <p className="text-[21px] font-bold uppercase tracking-[0.24em] text-neutral-900">Invoice</p>
              <dl className="mt-3 grid grid-cols-[auto_auto] gap-x-6 gap-y-1.5 text-[12.5px]">
                <MetaRow label="Invoice no." value={invoice.number} />
                <MetaRow label="Issue date" value={invoiceDate(invoice.issueDate)} />
                <MetaRow label="Due date" value={invoiceDate(invoice.dueDate)} />
                <MetaRow label="Currency" value={currency} />
              </dl>
            </div>
          </div>

          {invoice.projectName ? (
            <p className="mt-5 text-[12.5px] text-neutral-600">
              <span className="font-bold uppercase tracking-[0.1em] text-neutral-500">Project: </span>
              <span className="font-semibold text-neutral-900">{invoice.projectName}</span>
            </p>
          ) : null}

          <ItemsTable invoice={invoice} currency={currency} />
          <TotalsBlock invoice={invoice} currency={currency} />
          <NotesAndTerms invoice={invoice} />
        </div>
      </article>
    );
  }

  if (template === "modern") {
    return (
      <article className={wrapperClass}>
        <div className="flex flex-col gap-5 bg-neutral-900 px-5 py-8 text-white sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <Logo invoice={invoice} inverted />
            {hasBusinessDetails ? (
              <ContactBlock
                name={visibleBusinessName}
                email={invoice.businessEmail}
                phone={invoice.businessPhone}
                website={invoice.businessWebsite}
                address={invoice.businessAddress}
                taxId={invoice.businessTaxId}
                inverted
              />
            ) : null}
          </div>
          <div className="sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white opacity-80">Invoice</p>
            <p className="mt-1.5 text-[20px] font-semibold tracking-[-0.01em] text-white">{invoice.number}</p>
          </div>
        </div>
        <div className="pt-6">
          <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <ClientBlock invoice={invoice} />
            <dl className="grid grid-cols-[auto_auto] gap-x-7 gap-y-1.5 text-[12.5px]">
              <MetaRow label="Date" value={invoiceDate(invoice.issueDate)} />
              <MetaRow label="Due" value={invoiceDate(invoice.dueDate)} />
              {invoice.projectName ? <MetaRow label="Project" value={invoice.projectName} /> : null}
              <MetaRow label="Currency" value={currency} />
            </dl>
          </div>
          <ItemsTable invoice={invoice} currency={currency} />
          <TotalsBlock invoice={invoice} currency={currency} boxed />
          <NotesAndTerms invoice={invoice} />
        </div>
      </article>
    );
  }

  if (template === "detailed") {
    return (
      <article className={wrapperClass}>
        <div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3.5">
              <Logo invoice={invoice} />
              {hasBusinessDetails ? business : null}
            </div>
            <div className="rounded-md border border-neutral-200 px-5 py-4 sm:min-w-[205px] sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-500">Invoice</p>
              <p className="mt-1 text-[18px] font-semibold tracking-[-0.01em] text-neutral-900">
                {invoice.number}
              </p>
              <p className="mt-0.5 text-[12px] text-neutral-500">{invoiceDate(invoice.issueDate)}</p>
            </div>
          </div>

          <div className="mt-7 grid gap-6 border-t border-neutral-200 pt-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <ClientBlock invoice={invoice} />
            <div className="rounded-md border border-neutral-200 bg-neutral-50 p-4">
              <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-2 text-[12.5px]">
                <MetaRow label="Issue date" value={invoiceDate(invoice.issueDate)} />
                <MetaRow label="Due date" value={invoiceDate(invoice.dueDate)} />
                {invoice.projectName ? <MetaRow label="Project" value={invoice.projectName} /> : null}
                <MetaRow label="Currency" value={currency} />
              </dl>
            </div>
          </div>

          <ItemsTable invoice={invoice} currency={currency} detailed />
          <TotalsBlock invoice={invoice} currency={currency} />
          <NotesAndTerms invoice={invoice} />
        </div>
      </article>
    );
  }

  if (template === "compact") {
    return (
      <article className={wrapperClass}>
        <div>
          <div className="flex flex-col gap-4 border-b border-neutral-300 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Logo invoice={invoice} small />
              {hasBusinessDetails ? business : null}
            </div>
            <div className="sm:text-right">
              <p className="text-[20px] font-semibold uppercase tracking-[0.24em] text-neutral-900">Invoice</p>
              <p className="mt-0.5 text-[12.5px] font-medium text-neutral-600">{invoice.number}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <ClientBlock invoice={invoice} />
            <dl className="grid grid-cols-[auto_auto] gap-x-5 gap-y-1 text-[12.5px]">
              <MetaRow label="Issued" value={invoiceDate(invoice.issueDate)} />
              <MetaRow label="Due" value={invoiceDate(invoice.dueDate)} />
              {invoice.projectName ? <MetaRow label="Project" value={invoice.projectName} /> : null}
              <MetaRow label="Currency" value={currency} />
            </dl>
          </div>

          <ItemsTable invoice={invoice} currency={currency} dense />
          <TotalsBlock invoice={invoice} currency={currency} dense />
          <NotesAndTerms invoice={invoice} dense />
        </div>
      </article>
    );
  }

  if (template === "minimal") {
    return (
      <article className={cn(wrapperClass, "invoice-sans")}>
        <div>
          <div className="flex flex-col gap-5 border-b border-neutral-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              {invoice.logo ? (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-neutral-200 text-[13px] font-semibold text-neutral-700">
                  {invoice.logo}
                </span>
              ) : null}
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-neutral-500">Invoice</p>
                {visibleBusinessName ? (
                  <p className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-neutral-900">
                    {visibleBusinessName}
                  </p>
                ) : null}
                <div className="mt-1.5 text-[12.5px] leading-5 text-neutral-600">
                  <ContactBlock
                    showName={false}
                    email={invoice.businessEmail}
                    phone={invoice.businessPhone}
                    website={invoice.businessWebsite}
                    address={invoice.businessAddress}
                    taxId={invoice.businessTaxId}
                  />
                </div>
              </div>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-5 gap-y-1 text-[12.5px]">
              <MetaRow label="Invoice no." value={invoice.number} />
              <MetaRow label="Issue date" value={invoiceDate(invoice.issueDate)} />
              <MetaRow label="Due date" value={invoiceDate(invoice.dueDate)} />
              <MetaRow label="Currency" value={currency} />
            </dl>
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <ClientBlock invoice={invoice} label="Billed to" />
            <div className="text-[12.5px] sm:text-right">
              {invoice.projectName ? (
                <>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-neutral-500">Project</p>
                  <p className="mt-1 font-semibold text-neutral-900">{invoice.projectName}</p>
                </>
              ) : null}
            </div>
          </div>

          <ItemsTable invoice={invoice} currency={currency} dense />
          <TotalsBlock invoice={invoice} currency={currency} />
          <NotesAndTerms invoice={invoice} />
        </div>
      </article>
    );
  }

  if (template === "executive") {
    return (
      <article className={wrapperClass}>
        <div>
          <div className="flex items-center justify-between gap-4 bg-neutral-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <Logo invoice={invoice} inverted small />
              <p className="text-[14px] font-semibold uppercase tracking-[0.08em] text-white">
                {visibleBusinessName || "Invoice"}
              </p>
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white">Invoice</p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            <ClientBlock invoice={invoice} />
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-neutral-500">Project</p>
              <p className="mt-2 text-[13px] font-semibold text-neutral-900">{invoice.projectName || "—"}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-5 gap-y-1.5 text-[12px]">
              <MetaRow label="Invoice no." value={invoice.number} />
              <MetaRow label="Issue date" value={invoiceDate(invoice.issueDate)} />
              <MetaRow label="Due date" value={invoiceDate(invoice.dueDate)} />
              <MetaRow label="Currency" value={currency} />
            </dl>
          </div>

          {hasBusinessDetails ? (
            <div className="mt-4 border-t border-neutral-200 pt-3 text-[11.5px] leading-5 text-neutral-600">
              <ContactBlock
                showName={false}
                email={invoice.businessEmail}
                phone={invoice.businessPhone}
                website={invoice.businessWebsite}
                address={invoice.businessAddress}
                taxId={invoice.businessTaxId}
              />
            </div>
          ) : null}

          <ItemsTable invoice={invoice} currency={currency} />
          <TotalsBlock invoice={invoice} currency={currency} boxed />
          <NotesAndTerms invoice={invoice} />
        </div>
      </article>
    );
  }

  if (template === "consultant") {
    return (
      <article className={wrapperClass}>
        <div>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3.5">
              <Logo invoice={invoice} />
              {hasBusinessDetails ? business : null}
            </div>
            <div className="sm:text-right">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-neutral-500">Invoice</p>
              <p className="mt-1 text-[15px] font-semibold text-neutral-900">{invoice.number}</p>
              <p className="mt-0.5 text-[11.5px] text-neutral-500">
                Issued {invoiceDate(invoice.issueDate)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-md border border-neutral-300 bg-neutral-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-neutral-500">Engagement</p>
              <p className="mt-1 text-[16px] font-bold text-neutral-900">
                {invoice.projectName || "Professional services"}
              </p>
              <p className="mt-0.5 text-[11.5px] text-neutral-600">Prepared for {invoice.clientName}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-neutral-500">Amount due</p>
              <p className="mt-1 text-[25px] font-bold leading-none tracking-[-0.02em] tabular-nums text-neutral-900">
                {formatMoney(invoice.totalCents, currency)}
              </p>
              <p className="mt-1.5 text-[11px] text-neutral-500">Due {invoiceDate(invoice.dueDate)}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <ClientBlock invoice={invoice} />
            <dl className="grid grid-cols-[auto_auto] gap-x-5 gap-y-1.5 text-[11.5px]">
              <MetaRow label="Issue date" value={invoiceDate(invoice.issueDate)} />
              <MetaRow label="Due date" value={invoiceDate(invoice.dueDate)} />
              <MetaRow label="Currency" value={currency} />
            </dl>
          </div>

          <ItemsTable invoice={invoice} currency={currency} />
          <TotalsBlock invoice={invoice} currency={currency} />
          <NotesAndTerms invoice={invoice} />
        </div>
      </article>
    );
  }

  if (template === "ledger") {
    return (
      <article className={wrapperClass}>
        <div className="border border-neutral-900 p-5">
          <div className="flex flex-col gap-4 border-b-2 border-neutral-900 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <Logo invoice={invoice} small />
              {hasBusinessDetails ? business : null}
            </div>
            <div className="sm:text-right">
              <p className="text-[19px] font-bold uppercase tracking-[0.16em] text-neutral-900">Invoice</p>
              <p className="mt-1 text-[13px] font-semibold text-neutral-700">{invoice.number}</p>
            </div>
          </div>

          <div className="grid gap-5 border-b border-neutral-900 py-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <ClientBlock invoice={invoice} />
            <dl className="grid grid-cols-[auto_auto] content-start gap-x-5 gap-y-1.5 text-[11.5px]">
              <MetaRow label="Issue date" value={invoiceDate(invoice.issueDate)} />
              <MetaRow label="Due date" value={invoiceDate(invoice.dueDate)} />
              {invoice.projectName ? <MetaRow label="Project" value={invoice.projectName} /> : null}
              <MetaRow label="Currency" value={currency} />
            </dl>
          </div>

          <ItemsTable invoice={invoice} currency={currency} ruled />
          <TotalsBlock invoice={invoice} currency={currency} boxed square />
          <NotesAndTerms invoice={invoice} />

          <div className="mt-6 grid gap-2 border-t-2 border-dashed border-neutral-400 pt-3 text-[11px] text-neutral-600 sm:grid-cols-3">
            <div>
              <p className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-neutral-500">Remittance advice</p>
              <p className="mt-0.5 font-semibold text-neutral-900">{invoice.number}</p>
            </div>
            <div>
              <p className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-neutral-500">Amount due</p>
              <p className="mt-0.5 font-semibold text-neutral-900">{formatMoney(invoice.totalCents, currency)}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-neutral-500">Client</p>
              <p className="mt-0.5 font-semibold text-neutral-900">{invoice.clientName}</p>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Classic — traditional academic-style invoice.
  return (
    <article className={wrapperClass}>
      <div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <Logo invoice={invoice} />
            {hasBusinessDetails ? business : null}
          </div>
          <dl className="grid grid-cols-[auto_auto] gap-x-5 gap-y-1.5 text-[12.5px]">
            <MetaRow label="Invoice no." value={invoice.number} />
            <MetaRow label="Issue date" value={invoiceDate(invoice.issueDate)} />
            <MetaRow label="Due date" value={invoiceDate(invoice.dueDate)} />
          </dl>
        </div>

        <div className="mt-7 flex items-center gap-4">
          <div className="h-px flex-1 bg-neutral-300" />
          <h2 className="text-center text-[19px] font-bold uppercase tracking-[0.32em] text-neutral-900">
            Invoice
          </h2>
          <div className="h-px flex-1 bg-neutral-300" />
        </div>

        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <ClientBlock invoice={invoice} />
          <div className="text-[12.5px] sm:text-right">
            {invoice.projectName ? (
              <>
                <p className="font-bold uppercase tracking-[0.12em] text-neutral-500">Project</p>
                <p className="mt-1 font-semibold text-neutral-900">{invoice.projectName}</p>
              </>
            ) : null}
            <p className="mt-1 text-neutral-500">
              All amounts in <span className="font-semibold text-neutral-900">{currency}</span>
            </p>
          </div>
        </div>

        <ItemsTable invoice={invoice} currency={currency} />
        <TotalsBlock invoice={invoice} currency={currency} />
        <NotesAndTerms invoice={invoice} />
      </div>
    </article>
  );
}
