"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { updateBillingDefaults } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { CURRENCIES, centsToDollarInput, dollarsToCents } from "@/lib/billing-rates";

export function BillingPricingForm({
  currency: initialCurrency,
  defaultHourlyRateCents: initialRateCents,
}: {
  currency: string;
  defaultHourlyRateCents: number | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [currency, setCurrency] = React.useState(initialCurrency);
  const [defaultRate, setDefaultRate] = React.useState(centsToDollarInput(initialRateCents));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const defaultHourlyRateCents = dollarsToCents(defaultRate);
    if (defaultRate.trim() && defaultHourlyRateCents === null) {
      toast.error("Enter a valid default hourly rate.");
      return;
    }
    startTransition(async () => {
      const result = await updateBillingDefaults({ currency, defaultHourlyRateCents });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Pricing updated");
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4 p-5">
      <div className="grid gap-4 sm:grid-cols-[150px_1fr]">
        <Field label="Currency">
          <Select value={currency} onChange={(event) => setCurrency(event.target.value)}>
            {CURRENCIES.map((entry) => (
              <option key={entry.code} value={entry.code}>
                {entry.code} · {entry.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Default hourly rate" hint="Used by projects that inherit their rate. Leave blank for none.">
          <Input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={defaultRate}
            onChange={(event) => setDefaultRate(event.target.value)}
            placeholder="0.00"
          />
        </Field>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] leading-4 text-muted-2">
          Set project-specific prices in a project&apos;s Edit details → Billing.
        </p>
        <Button type="submit" size="sm" loading={pending} className="shrink-0 gap-1.5">
          <Save className="h-3.5 w-3.5" /> Save pricing
        </Button>
      </div>
    </form>
  );
}
