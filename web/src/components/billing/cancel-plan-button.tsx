"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Ban } from "lucide-react";
import { toast } from "sonner";
import { cancelSubscription } from "@/app/actions/billing";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { Button } from "@/components/ui/button";

export function CancelPlanButton({
  periodEnd,
  immediate = false,
}: {
  periodEnd: string | null;
  immediate?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-full justify-center gap-2 border-danger/35 text-[12px] font-semibold text-danger hover:border-danger/55 hover:bg-danger-soft hover:text-danger"
        onClick={() => setOpen(true)}
      >
        <Ban className="h-3.5 w-3.5" />
        Cancel plan
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel Kairos Pro?"
        description={
          immediate
            ? "Your Pro features will end immediately and your account will return to the Free plan."
            : periodEnd
              ? `Your Pro features stay active until ${periodEnd}. You won't be charged again after that.`
              : "Your subscription will stop renewing. Pro features remain available until the end of the current billing period."
        }
        confirmLabel={immediate ? "Cancel plan" : "Cancel subscription"}
        destructive
        onConfirm={async () => {
          const result = await cancelSubscription();
          if (result.ok) {
            toast.success(result.message ?? "Subscription cancelled.");
            router.refresh();
          }
          return result;
        }}
      />
    </>
  );
}
