"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Printer, RotateCcw, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteInvoice, updateInvoiceStatus } from "@/app/actions/invoices";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { Button } from "@/components/ui/button";

export function InvoiceStatusActions({
  invoiceId,
  number,
  status,
}: {
  invoiceId: string;
  number: string;
  status: "DRAFT" | "SENT" | "PAID";
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const setStatus = (next: "DRAFT" | "SENT" | "PAID", message: string) => {
    startTransition(async () => {
      const result = await updateInvoiceStatus(invoiceId, next);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(message);
      router.refresh();
    });
  };

  return (
    <>
      <div className="no-print flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" onClick={() => window.print()} className="gap-1.5">
          <Printer className="h-3.5 w-3.5" /> Print / Save PDF
        </Button>
        {status === "DRAFT" ? (
          <>
            <Button
              type="button"
              variant="outline"
              loading={pending}
              onClick={() => setStatus("PAID", "Invoice marked paid")}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark paid
            </Button>
            <Button
              type="button"
              loading={pending}
              onClick={() => setStatus("SENT", "Invoice marked sent")}
              className="gap-1.5"
            >
              <Send className="h-3.5 w-3.5" /> Mark sent
            </Button>
          </>
        ) : status === "SENT" ? (
          <>
            <Button
              type="button"
              variant="outline"
              loading={pending}
              onClick={() => setStatus("DRAFT", "Invoice moved back to draft")}
              className="gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Back to draft
            </Button>
            <Button
              type="button"
              loading={pending}
              onClick={() => setStatus("PAID", "Invoice marked paid")}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark paid
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="outline"
            loading={pending}
            onClick={() => setStatus("SENT", "Invoice marked unpaid")}
            className="gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Mark unpaid
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          className="gap-1.5 text-danger hover:bg-danger-soft hover:text-danger"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </Button>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete invoice ${number}?`}
        description="The invoice will be removed and its tracked time entries will become uninvoiced again."
        confirmLabel="Delete invoice"
        destructive
        onConfirm={async () => {
          const result = await deleteInvoice(invoiceId);
          if (result.ok) {
            toast.success("Invoice deleted");
            setDeleteOpen(false);
            router.push("/invoices");
            router.refresh();
          }
          return result.ok ? { ok: true } : { ok: false, error: result.error };
        }}
      />
    </>
  );
}
