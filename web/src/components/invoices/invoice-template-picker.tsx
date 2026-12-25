"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { updateInvoiceTemplate } from "@/app/actions/invoices";
import { INVOICE_TEMPLATES, normalizeInvoiceTemplate, type InvoiceTemplate } from "@/lib/invoice-templates";
import { cn } from "@/lib/utils";

function Bar({ className }: { className?: string }) {
  return <div className={cn("h-[2px] rounded-full bg-neutral-300", className)} />;
}

function TemplateThumb({ template }: { template: InvoiceTemplate }) {
  if (template === "minimal") {
    return (
      <div className="flex h-[102px] w-full flex-col rounded-md border border-neutral-200 bg-white p-2.5 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="space-y-1.5">
            <Bar className="w-6 bg-neutral-400" />
            <Bar className="w-16 bg-neutral-700" />
            <Bar className="w-11" />
          </div>
          <div className="w-12 space-y-1.5">
            <Bar className="w-full" />
            <Bar className="ml-auto w-9" />
            <Bar className="ml-auto w-7" />
          </div>
        </div>
        <div className="mt-3 space-y-1.5">
          <Bar className="w-11 bg-neutral-500" />
          <Bar className="w-full" />
          <Bar className="w-5/6" />
          <Bar className="w-full" />
        </div>
        <div className="mt-auto flex justify-end">
          <Bar className="w-9 bg-neutral-700" />
        </div>
      </div>
    );
  }

  if (template === "executive") {
    return (
      <div className="flex h-[102px] w-full flex-col overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm">
        <div className="flex items-center justify-between bg-neutral-900 px-2.5 py-1.5">
          <Bar className="w-12 bg-white/80" />
          <Bar className="w-7 bg-white/70" />
        </div>
        <div className="flex flex-1 flex-col p-2.5">
          <div className="flex justify-between gap-2">
            <div className="flex-1 space-y-1">
              <Bar className="w-7 bg-neutral-500" />
              <Bar className="w-11" />
            </div>
            <div className="flex-1 space-y-1">
              <Bar className="w-7 bg-neutral-500" />
              <Bar className="w-9" />
            </div>
            <div className="w-9 space-y-1">
              <Bar />
              <Bar className="w-8" />
              <Bar />
            </div>
          </div>
          <div className="mt-2 space-y-1 border-t border-neutral-800 pt-1">
            <Bar className="w-full" />
            <Bar className="w-11/12" />
          </div>
          <div className="mt-auto flex justify-end border-t border-neutral-200 pt-1">
            <Bar className="w-9 bg-neutral-700" />
          </div>
        </div>
      </div>
    );
  }

  if (template === "consultant") {
    return (
      <div className="flex h-[102px] w-full flex-col rounded-md border border-neutral-200 bg-white p-2.5 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Bar className="w-11 bg-neutral-600" />
            <Bar className="w-14" />
          </div>
          <div className="space-y-1 text-right">
            <Bar className="ml-auto w-6 bg-neutral-600" />
            <Bar className="ml-auto w-9" />
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between rounded-sm border border-neutral-800 px-2 py-1.5">
          <div className="space-y-1">
            <Bar className="w-8 bg-neutral-500" />
            <Bar className="w-11" />
          </div>
          <Bar className="w-9 bg-neutral-800" />
        </div>
        <div className="mt-auto space-y-1 border-t border-neutral-800 pt-1">
          <Bar className="w-full" />
          <Bar className="w-4/5" />
          <div className="flex justify-end border-t border-neutral-200 pt-1">
            <Bar className="w-8 bg-neutral-700" />
          </div>
        </div>
      </div>
    );
  }

  if (template === "ledger") {
    return (
      <div className="flex h-[102px] w-full flex-col rounded-md border border-neutral-300 bg-white p-2 shadow-sm">
        <div className="flex flex-1 flex-col border border-neutral-800 p-2">
          <div className="flex items-center justify-between border-b-2 border-neutral-800 pb-1.5">
            <Bar className="w-11 bg-neutral-700" />
            <Bar className="w-8 bg-neutral-800" />
          </div>
          <div className="flex justify-between gap-2 border-b border-neutral-800 py-1.5">
            <div className="flex-1 space-y-1">
              <Bar className="w-7 bg-neutral-500" />
              <Bar className="w-10" />
            </div>
            <div className="w-9 space-y-1">
              <Bar />
              <Bar className="w-7" />
            </div>
          </div>
          <div className="my-1.5 space-y-1 border border-neutral-400 p-1">
            <Bar className="w-full" />
            <Bar className="w-full" />
            <Bar className="w-4/5" />
          </div>
          <div className="mt-auto flex justify-end">
            <div className="w-12 border border-neutral-800 p-1">
              <Bar className="ml-auto w-7 bg-neutral-700" />
            </div>
          </div>
        </div>
        <div className="mt-1 border-t border-dashed border-neutral-500" />
      </div>
    );
  }

  if (template === "letterhead") {
    return (
      <div className="flex h-[102px] w-full flex-col rounded-md border border-neutral-200 bg-white p-2.5 shadow-sm">
        <div className="flex flex-col items-center gap-1">
          <Bar className="w-14 bg-neutral-700" />
          <Bar className="w-20" />
        </div>
        <div className="my-2 space-y-0.5">
          <div className="border-t border-neutral-800" />
          <div className="border-t border-neutral-800" />
        </div>
        <div className="flex justify-between gap-2">
          <div className="flex-1 space-y-1">
            <Bar className="w-8 bg-neutral-500" />
            <Bar className="w-12" />
          </div>
          <div className="w-12 space-y-1">
            <Bar />
            <Bar className="w-10" />
          </div>
        </div>
        <div className="mt-auto space-y-1 border-t border-neutral-800 pt-1">
          <Bar className="w-full" />
          <Bar className="w-4/5" />
          <div className="border-t border-neutral-800 pt-1">
            <Bar className="ml-auto w-8 bg-neutral-700" />
          </div>
        </div>
      </div>
    );
  }

  if (template === "modern") {
    return (
      <div className="flex h-[102px] w-full flex-col overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm">
        <div className="flex items-center justify-between bg-neutral-900 px-2.5 py-2">
          <div className="space-y-1">
            <Bar className="w-12 bg-white/80" />
            <Bar className="w-9 bg-white/50" />
          </div>
          <div className="space-y-1 text-right">
            <Bar className="ml-auto w-8 bg-white/80" />
            <Bar className="ml-auto w-6 bg-white/50" />
          </div>
        </div>
        <div className="flex flex-1 flex-col p-2.5">
          <div className="flex justify-between gap-3">
            <div className="flex-1 space-y-1">
              <Bar className="w-8 bg-neutral-500" />
              <Bar className="w-12" />
            </div>
            <div className="w-12 space-y-1">
              <Bar />
              <Bar className="w-10" />
            </div>
          </div>
          <div className="mt-auto space-y-1 border-t border-neutral-800 pt-1">
            <Bar className="w-full" />
            <Bar className="w-11/12" />
            <div className="flex justify-end border-t border-neutral-200 pt-1">
              <Bar className="w-9 bg-neutral-700" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (template === "detailed") {
    return (
      <div className="flex h-[102px] w-full flex-col rounded-md border border-neutral-200 bg-white p-2.5 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Bar className="w-10 bg-neutral-600" />
            <Bar className="w-14" />
          </div>
          <div className="w-11 space-y-1 rounded border border-neutral-300 p-1">
            <Bar className="w-7 bg-neutral-600" />
            <Bar className="w-full" />
          </div>
        </div>
        <div className="mt-2 space-y-1 border-t border-neutral-300 pt-1.5">
          <div className="grid grid-cols-5 gap-1">
            <Bar className="col-span-2 bg-neutral-500" />
            <Bar className="bg-neutral-500" />
            <Bar className="bg-neutral-500" />
            <Bar className="bg-neutral-500" />
          </div>
          <Bar className="w-full" />
          <Bar className="w-11/12" />
          <Bar className="w-full" />
        </div>
        <div className="mt-auto flex justify-end border-t border-neutral-800 pt-1">
          <Bar className="w-10 bg-neutral-700" />
        </div>
      </div>
    );
  }

  if (template === "compact") {
    return (
      <div className="flex h-[102px] w-full flex-col rounded-md border border-neutral-200 bg-white p-2.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5">
          <div className="space-y-1">
            <Bar className="w-9 bg-neutral-700" />
            <Bar className="w-12" />
          </div>
          <Bar className="w-7 bg-neutral-800" />
        </div>
        <div className="mt-1.5 flex justify-between gap-3">
          <div className="flex-1 space-y-1">
            <Bar className="w-8" />
            <Bar className="w-11" />
          </div>
          <div className="w-11 space-y-1">
            <Bar />
            <Bar className="w-9" />
          </div>
        </div>
        <div className="mt-auto space-y-0.5 border-t border-neutral-800 pt-1">
          <Bar className="w-full" />
          <Bar className="w-full" />
          <Bar className="w-4/5" />
          <div className="border-t border-neutral-800 pt-0.5">
            <Bar className="ml-auto w-8 bg-neutral-700" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[102px] w-full flex-col rounded-md border border-neutral-200 bg-white p-2.5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <Bar className="w-11 bg-neutral-700" />
          <Bar className="w-14" />
        </div>
        <div className="w-12 space-y-1">
          <Bar />
          <Bar className="w-10" />
          <Bar />
        </div>
      </div>
      <div className="my-2 flex items-center justify-center border-y border-neutral-800 py-1">
        <Bar className="w-10 bg-neutral-800" />
      </div>
      <div className="flex justify-between gap-3">
        <div className="flex-1 space-y-1">
          <Bar className="w-8 bg-neutral-500" />
          <Bar className="w-12" />
        </div>
        <div className="w-11 space-y-1">
          <Bar />
          <Bar className="w-9" />
        </div>
      </div>
      <div className="mt-auto space-y-1 border-t border-neutral-800 pt-1">
        <Bar className="w-full" />
        <Bar className="w-11/12" />
        <div className="flex justify-end border-t border-neutral-200 pt-1">
          <Bar className="w-9 bg-neutral-700" />
        </div>
      </div>
    </div>
  );
}

export function InvoiceTemplatePicker({
  invoiceId,
  template,
}: {
  invoiceId: string;
  template: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const selected = normalizeInvoiceTemplate(template);

  const choose = (next: InvoiceTemplate) => {
    if (next === selected) return;
    startTransition(async () => {
      const result = await updateInvoiceTemplate(invoiceId, next);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      const label = INVOICE_TEMPLATES.find((entry) => entry.value === next)?.label ?? "Classic";
      toast.success(`${label} template selected`);
      router.refresh();
    });
  };

  return (
    <section className="no-print card p-3.5" aria-label="Invoice templates">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1 pb-3">
        <div>
          <h2 className="text-[12px] font-bold tracking-tight">Invoice template</h2>
          <p className="mt-0.5 text-[10.5px] text-muted">
            Choose a print layout preview. Used for screen preview, print, and PDF.
          </p>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-2">
          {INVOICE_TEMPLATES.find((entry) => entry.value === selected)?.label}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {INVOICE_TEMPLATES.map((entry) => {
          const active = selected === entry.value;
          return (
            <button
              key={entry.value}
              type="button"
              onClick={() => choose(entry.value)}
              disabled={pending}
              aria-pressed={active}
              title={entry.description}
              className={cn(
                "group w-full min-w-0 rounded-xl border p-2 text-left transition-all disabled:opacity-70",
                active
                  ? "border-primary bg-primary-soft/60 shadow-[0_0_0_1px_var(--primary)]"
                  : "border-border bg-surface hover:border-border-strong hover:bg-surface-2",
              )}
            >
              <TemplateThumb template={entry.value} />
              <span className="mt-2 flex items-center justify-between gap-1 px-0.5">
                <span className={cn("text-[11px] font-semibold", active ? "text-primary" : "text-text")}>
                  {entry.label}
                </span>
                {active ? (
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-contrast">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                ) : null}
              </span>
              <span className="mt-0.5 block truncate px-0.5 text-[9px] text-muted-2">
                {entry.description}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
