export const CURRENCIES = [
  { code: "USD", label: "US Dollar" },
  { code: "EUR", label: "Euro" },
  { code: "GBP", label: "British Pound" },
  { code: "CAD", label: "Canadian Dollar" },
  { code: "AUD", label: "Australian Dollar" },
  { code: "NZD", label: "New Zealand Dollar" },
  { code: "JPY", label: "Japanese Yen" },
  { code: "CHF", label: "Swiss Franc" },
  { code: "SEK", label: "Swedish Krona" },
  { code: "NOK", label: "Norwegian Krone" },
  { code: "DKK", label: "Danish Krone" },
  { code: "INR", label: "Indian Rupee" },
  { code: "SGD", label: "Singapore Dollar" },
  { code: "HKD", label: "Hong Kong Dollar" },
  { code: "ZAR", label: "South African Rand" },
  { code: "BRL", label: "Brazilian Real" },
  { code: "MXN", label: "Mexican Peso" },
  { code: "PLN", label: "Polish Zloty" },
  { code: "CZK", label: "Czech Koruna" },
  { code: "AED", label: "UAE Dirham" },
] as const;

export const CURRENCY_CODES = CURRENCIES.map((currency) => currency.code) as string[];

export type BillingItem = {
  id: string;
  parentId: string | null;
  billable?: boolean | null;
  hourlyRateCents?: number | null;
};

export type WorkspaceBilling = {
  currency?: string | null;
  defaultHourlyRateCents?: number | null;
};

export type ResolvedItemBilling = {
  billable: boolean;
  hourlyRateCents: number | null;
  billableSource: "item" | "ancestor" | "default";
  rateSource: "item" | "ancestor" | "workspace" | "none";
};

export function isSupportedCurrency(value: string | null | undefined): value is string {
  return Boolean(value && CURRENCY_CODES.includes(value));
}

export function currencyCode(value: string | null | undefined) {
  return isSupportedCurrency(value) ? value : "USD";
}

/** Resolve the project's effective billing rules, walking up the item tree. */
export function resolveItemBilling(
  items: BillingItem[],
  itemId: string | null | undefined,
  workspace: WorkspaceBilling,
): ResolvedItemBilling {
  const byId = new Map(items.map((item) => [item.id, item]));
  let billable: boolean | null = null;
  let billableSource: ResolvedItemBilling["billableSource"] = "default";
  let hourlyRateCents: number | null = null;
  let rateSource: ResolvedItemBilling["rateSource"] = "none";

  let current = itemId ? byId.get(itemId) : undefined;
  let first = true;
  let guard = 0;
  while (current && guard < 100) {
    if (billable === null && typeof current.billable === "boolean") {
      billable = current.billable;
      billableSource = first ? "item" : "ancestor";
    }
    if (hourlyRateCents === null && typeof current.hourlyRateCents === "number") {
      hourlyRateCents = current.hourlyRateCents;
      rateSource = first ? "item" : "ancestor";
    }
    if (billable !== null && hourlyRateCents !== null) break;
    current = current.parentId ? byId.get(current.parentId) : undefined;
    first = false;
    guard++;
  }

  if (hourlyRateCents === null && typeof workspace.defaultHourlyRateCents === "number") {
    hourlyRateCents = workspace.defaultHourlyRateCents;
    rateSource = "workspace";
  }

  return {
    billable: billable ?? false,
    hourlyRateCents,
    billableSource,
    rateSource,
  };
}

export function calculateBillableAmount(
  durationSeconds: number,
  hourlyRateCents: number | null | undefined,
  billable = true,
): number {
  if (!billable || !hourlyRateCents || hourlyRateCents <= 0 || durationSeconds <= 0) return 0;
  return Math.round((durationSeconds * hourlyRateCents) / 3600);
}

export function formatMoney(cents: number | null | undefined, currency: string | null | undefined) {
  const code = currencyCode(currency);
  const amount = (cents ?? 0) / 100;
  const digits = code === "JPY" ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}

export function formatHourlyRate(cents: number | null | undefined, currency: string | null | undefined) {
  if (typeof cents !== "number") return "No rate set";
  return `${formatMoney(cents, currency)}/hr`;
}

export function formatDecimalHours(seconds: number) {
  return (Math.max(0, seconds) / 3600).toFixed(2);
}

/** Parse a currency amount typed in major units (for example "85.50") into cents. */
export function dollarsToCents(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && !value.trim()) return null;
  const parsed = Number(String(value).replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}

export function centsToDollarInput(cents: number | null | undefined) {
  if (typeof cents !== "number") return "";
  return (cents / 100).toFixed(2);
}

export const MAX_HOURLY_RATE_CENTS = 100_000_000;
