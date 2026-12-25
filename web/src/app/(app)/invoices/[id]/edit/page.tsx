import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvoiceEditor } from "@/components/invoices/invoice-editor";
import { getAppContext } from "@/lib/dal";
import { db } from "@/lib/db";
import { normalizeInvoiceTemplate } from "@/lib/invoice-templates";

export const metadata: Metadata = { title: "Customize Invoice" };

export default async function EditInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await getAppContext();
  const invoice = await db.invoice.findFirst({
    where: { id, workspaceId: user.workspace.id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });
  if (!invoice) notFound();

  return (
    <div className="animate-fade-in">
      <InvoiceEditor
        workspaceName={user.workspace.name}
        invoice={{
          id: invoice.id,
          number: invoice.number,
          template: normalizeInvoiceTemplate(invoice.template),
          projectName: invoice.projectName,
          logo: invoice.logo,
          businessName:
            invoice.businessName.trim().toLowerCase() === user.workspace.name.trim().toLowerCase()
              ? ""
              : invoice.businessName,
          businessEmail: invoice.businessEmail,
          businessAddress: invoice.businessAddress,
          businessPhone: invoice.businessPhone,
          businessWebsite: invoice.businessWebsite,
          businessTaxId: invoice.businessTaxId,
          clientName: invoice.clientName,
          clientEmail: invoice.clientEmail,
          clientAddress: invoice.clientAddress,
          clientPhone: invoice.clientPhone,
          currency: invoice.currency,
          issueDate: invoice.issueDate.toISOString().slice(0, 10),
          dueDate: invoice.dueDate.toISOString().slice(0, 10),
          notes: invoice.notes,
          terms: invoice.terms,
          footer: invoice.footer,
          discountLabel: invoice.discountLabel,
          discountCents: invoice.discountCents,
          taxLabel: invoice.taxLabel,
          taxRateBps: invoice.taxRateBps,
          items: invoice.items.map((item) => ({
            id: item.id,
            description: item.description,
            projectName: item.projectName,
            workDate: item.workDate,
            quantity: item.quantity,
            hourlyRateCents: item.hourlyRateCents,
          })),
        }}
      />
    </div>
  );
}
