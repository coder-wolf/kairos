import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: {
      workspace: {
        include: {
          items: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
          goals: { include: { items: true } },
          timeSessions: { orderBy: { startTime: "asc" } },
          invoices: {
            orderBy: { createdAt: "asc" },
            include: { items: { orderBy: { sortOrder: "asc" } } },
          },
        },
      },
    },
  });

  if (!user?.workspace) {
    return NextResponse.json(
      { error: "Workspace not found" },
      { status: 404, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (user.sessionVersion !== (session.sessionVersion ?? 0)) {
    return NextResponse.json(
      { error: "Session expired" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    app: "Kairos",
    profile: {
      name: user.name,
      email: user.email,
      timezone: user.timezone,
      weekStartsOn: user.weekStartsOn,
    },
    workspace: {
      name: user.workspace.name,
      icon: user.workspace.icon,
      currency: user.workspace.currency,
      defaultHourlyRateCents: user.workspace.defaultHourlyRateCents,
      items: user.workspace.items.map((item) => ({
        id: item.id,
        parentId: item.parentId,
        name: item.name,
        type: item.type,
        description: item.description,
        color: item.color,
        billable: item.billable,
        hourlyRateCents: item.hourlyRateCents,
        archivedAt: item.archivedAt,
        createdAt: item.createdAt,
      })),
      goals: user.workspace.goals.map((goal) => ({
        id: goal.id,
        itemId: goal.itemId,
        itemIds: goal.items.map((entry) => entry.itemId),
        name: goal.name,
        targetSeconds: goal.targetSeconds,
        periodType: goal.periodType,
        daysOfWeek: goal.daysOfWeek,
        startDate: goal.startDate,
        endDate: goal.endDate,
        status: goal.status,
        targetHistory: goal.targetHistory,
      })),
      timeSessions: user.workspace.timeSessions.map((entry) => ({
        id: entry.id,
        itemId: entry.itemId,
        startTime: entry.startTime,
        endTime: entry.endTime,
        durationSeconds: entry.durationSeconds,
        description: entry.description,
        source: entry.source,
        billable: entry.billable,
        hourlyRateCents: entry.hourlyRateCents,
        billableAmountCents: entry.billableAmountCents,
        invoiceId: entry.invoiceId,
      })),
      invoices: user.workspace.invoices.map((invoice) => ({
        id: invoice.id,
        number: invoice.number,
        status: invoice.status,
        projectName: invoice.projectName,
        template: invoice.template,
        accentColor: invoice.accentColor,
        logo: invoice.logo,
        businessName: invoice.businessName,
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
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        notes: invoice.notes,
        terms: invoice.terms,
        footer: invoice.footer,
        discountLabel: invoice.discountLabel,
        discountCents: invoice.discountCents,
        taxLabel: invoice.taxLabel,
        taxRateBps: invoice.taxRateBps,
        taxCents: invoice.taxCents,
        subtotalCents: invoice.subtotalCents,
        totalCents: invoice.totalCents,
        sentAt: invoice.sentAt,
        paidAt: invoice.paidAt,
        createdAt: invoice.createdAt,
        items: invoice.items.map((item) => ({
          description: item.description,
          projectName: item.projectName,
          workDate: item.workDate,
          quantity: item.quantity,
          hourlyRateCents: item.hourlyRateCents,
          amountCents: item.amountCents,
        })),
      })),
    },
  };

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="kairos-export-${date}.json"`,
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    },
  });
}
