"use server";

import { z } from "zod";
import type {
  ActionResult,
  InvoiceCustomizationInput,
  InvoiceInput,
} from "@/lib/action-types";
import { requireWorkspace, revalidateApp } from "@/lib/authz";
import {
  calculateBillableAmount,
  isSupportedCurrency,
  MAX_HOURLY_RATE_CENTS,
} from "@/lib/billing-rates";
import { db } from "@/lib/db";
import { getAncestorPath, getSubtreeIds } from "@/lib/items";
import { overlapSeconds, startOfDayKey, toDateKey } from "@/lib/time";
import { addDaysToKey } from "@/lib/time";
import { trimIcon } from "@/lib/utils";
import { INVOICE_TEMPLATE_VALUES } from "@/lib/invoice-templates";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();

const invoiceItemSchema = z.object({
  description: z.string().trim().min(1, "Every line item needs a description.").max(240),
  projectName: optionalText(240),
  workDate: z
    .string()
    .regex(DATE_PATTERN, "Choose a valid work date.")
    .nullable()
    .optional(),
  quantity: z.number().finite().positive("Line quantity must be greater than zero.").max(100000),
  hourlyRateCents: z.number().int().min(0).max(MAX_HOURLY_RATE_CENTS),
});

const createInvoiceSchema = z.object({
  itemId: z.string().nullable().optional(),
  from: z.string().regex(DATE_PATTERN, "Choose a valid start date."),
  to: z.string().regex(DATE_PATTERN, "Choose a valid end date."),
  businessName: optionalText(160),
  clientName: z.string().trim().min(1, "Add a client name.").max(160),
  clientEmail: optionalText(200),
  clientAddress: optionalText(800),
  clientPhone: optionalText(80),
  issueDate: z.string().regex(DATE_PATTERN, "Choose a valid issue date."),
  dueDate: z.string().regex(DATE_PATTERN, "Choose a valid due date."),
  notes: optionalText(3000),
});

const customizationSchema = z.object({
  id: z.string().min(1),
  number: z.string().trim().min(1, "Invoice numbers can't be empty.").max(48),
  template: z.string().refine((value) => INVOICE_TEMPLATE_VALUES.includes(value as never), "Choose a valid invoice template."),
  projectName: optionalText(240),
  logo: optionalText(32),
  businessName: z.string().trim().max(160),
  businessEmail: optionalText(200),
  businessAddress: optionalText(800),
  businessPhone: optionalText(80),
  businessWebsite: optionalText(200),
  businessTaxId: optionalText(80),
  clientName: z.string().trim().min(1, "Add a client name.").max(160),
  clientEmail: optionalText(200),
  clientAddress: optionalText(800),
  clientPhone: optionalText(80),
  currency: z.string().refine(isSupportedCurrency, "Choose a supported currency."),
  issueDate: z.string().regex(DATE_PATTERN, "Choose a valid issue date."),
  dueDate: z.string().regex(DATE_PATTERN, "Choose a valid due date."),
  notes: optionalText(3000),
  terms: optionalText(3000),
  footer: optionalText(600),
  discountLabel: optionalText(80),
  discountCents: z.number().int().min(0).max(1_000_000_000),
  taxLabel: optionalText(80),
  taxRateBps: z.number().int().min(0).max(10000),
  items: z.array(invoiceItemSchema).max(200),
});

function dateKeyToUtc(dateKey: string) {
  return new Date(`${dateKey}T12:00:00.000Z`);
}

function cleanText(value: string | null | undefined, max: number) {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function validateDateOrder(from: string, to: string, fromLabel: string, toLabel: string) {
  if (from > to) return `${toLabel} must be on or after ${fromLabel.toLowerCase()}.`;
  return null;
}

export async function createInvoice(input: InvoiceInput): Promise<ActionResult> {
  const { user, workspace } = await requireWorkspace();
  const parsed = createInvoiceSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the invoice details." };
  }
  const data = parsed.data;

  const rangeError = validateDateOrder(data.from, data.to, "from date", "to date");
  if (rangeError) return { ok: false, error: rangeError };
  const dueError = validateDateOrder(data.issueDate, data.dueDate, "issue date", "due date");
  if (dueError) return { ok: false, error: dueError };

  const items = await db.item.findMany({ where: { workspaceId: workspace.id } });
  let subtree: Set<string> | null = null;
  let selectedItem: (typeof items)[number] | null = null;
  if (data.itemId) {
    selectedItem = items.find((item) => item.id === data.itemId) ?? null;
    if (!selectedItem) return { ok: false, error: "That project no longer exists." };
    subtree = getSubtreeIds(items, selectedItem.id);
  }

  const tz = user.timezone;
  const start = startOfDayKey(data.from, tz);
  const end = startOfDayKey(addDaysToKey(data.to, 1), tz);

  const sessions = await db.timeSession.findMany({
    where: {
      workspaceId: workspace.id,
      billable: true,
      invoiceId: null,
      ...(subtree ? { itemId: { in: Array.from(subtree) } } : {}),
      startTime: { lt: end },
      endTime: { gt: start },
    },
    orderBy: { startTime: "asc" },
  });

  const attachedSessionIds: string[] = [];
  const lineItems: Array<{
    sortOrder: number;
    workDate: string;
    description: string;
    projectName: string;
    quantity: number;
    hourlyRateCents: number;
    amountCents: number;
  }> = [];

  for (const session of sessions) {
    const overlap = overlapSeconds(session.startTime, session.endTime, start, end);
    if (overlap < 1) continue;
    const rateCents = session.hourlyRateCents ?? 0;
    const amountCents = calculateBillableAmount(overlap, rateCents, true);
    if (amountCents <= 0) continue;

    const item = items.find((candidate) => candidate.id === session.itemId);
    const path = getAncestorPath(items, session.itemId);
    const projectName = path.map((entry) => entry.name).join(" / ") || item?.name || "Project";
    const workDate = toDateKey(
      new Date(Math.max(session.startTime.getTime(), start.getTime())),
      tz,
    );

    attachedSessionIds.push(session.id);
    lineItems.push({
      sortOrder: lineItems.length,
      workDate,
      description: session.description?.trim() || item?.name || "Tracked time",
      projectName,
      quantity: overlap / 3600,
      hourlyRateCents: rateCents,
      amountCents,
    });
  }

  if (lineItems.length === 0) {
    return {
      ok: false,
      error:
        "No uninvoiced billable time with a saved rate was found in that range. Add a rate to the project or entries first.",
    };
  }

  const subtotalCents = lineItems.reduce((acc, item) => acc + item.amountCents, 0);
  if (subtotalCents <= 0) {
    return { ok: false, error: "The selected entries have no billable value to invoice." };
  }

  const lastInvoice = await db.invoice.findFirst({
    where: { workspaceId: workspace.id },
    orderBy: { createdAt: "desc" },
    select: {
      template: true,
      accentColor: true,
      logo: true,
      businessName: true,
      businessEmail: true,
      businessAddress: true,
      businessPhone: true,
      businessWebsite: true,
      businessTaxId: true,
      terms: true,
      footer: true,
      taxLabel: true,
      taxRateBps: true,
    },
  });

  const year = data.issueDate.slice(0, 4);
  const prefix = `INV-${year}-`;
  const existingNumbers = await db.invoice.findMany({
    where: { workspaceId: workspace.id, number: { startsWith: prefix } },
    select: { number: true },
  });
  const maxSequence = existingNumbers.reduce((max, entry) => {
    const suffix = entry.number.slice(prefix.length);
    const value = Number(suffix);
    return Number.isInteger(value) && value > max ? value : max;
  }, 0);
  const number = `${prefix}${String(maxSequence + 1).padStart(4, "0")}`;

  try {
    const invoice = await db.$transaction(async (tx) => {
      const created = await tx.invoice.create({
        data: {
          userId: user.id,
          workspaceId: workspace.id,
          number,
          template: "classic",
          accentColor: "#111827",
          projectName: selectedItem?.name ?? null,
          logo: lastInvoice?.logo ?? null,
          businessName:
            data.businessName !== undefined
              ? (cleanText(data.businessName, 160) ?? "")
              : lastInvoice?.businessName &&
                  lastInvoice.businessName.trim().toLowerCase() !== workspace.name.trim().toLowerCase()
                ? lastInvoice.businessName
                : "",
          businessEmail: lastInvoice?.businessEmail ?? null,
          businessAddress: lastInvoice?.businessAddress ?? null,
          businessPhone: lastInvoice?.businessPhone ?? null,
          businessWebsite: lastInvoice?.businessWebsite ?? null,
          businessTaxId: lastInvoice?.businessTaxId ?? null,
          clientName: data.clientName,
          clientEmail: cleanText(data.clientEmail, 200),
          clientAddress: cleanText(data.clientAddress, 800),
          clientPhone: cleanText(data.clientPhone, 80),
          currency: workspace.currency,
          issueDate: dateKeyToUtc(data.issueDate),
          dueDate: dateKeyToUtc(data.dueDate),
          notes: cleanText(data.notes, 3000),
          terms: lastInvoice?.terms ?? null,
          footer: lastInvoice?.footer ?? null,
          taxLabel: lastInvoice?.taxLabel ?? null,
          taxRateBps: lastInvoice?.taxRateBps ?? 0,
          subtotalCents,
          totalCents: subtotalCents,
          items: { create: lineItems },
        },
      });

      const linked = await tx.timeSession.updateMany({
        where: { id: { in: attachedSessionIds }, workspaceId: workspace.id, invoiceId: null },
        data: { invoiceId: created.id },
      });
      if (linked.count !== attachedSessionIds.length) {
        throw new Error("INVOICE_CONFLICT");
      }
      return created;
    });

    revalidateApp();
    return { ok: true, id: invoice.id, message: "Invoice generated" };
  } catch (error) {
    if (error instanceof Error && error.message === "INVOICE_CONFLICT") {
      return {
        ok: false,
        error: "Some entries were just invoiced elsewhere. Refresh and try again.",
      };
    }
    return { ok: false, error: "Could not generate this invoice." };
  }
}

export async function saveInvoice(input: InvoiceCustomizationInput): Promise<ActionResult> {
  const { workspace } = await requireWorkspace();
  const parsed = customizationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the invoice details." };
  }
  const data = parsed.data;

  const existing = await db.invoice.findFirst({
    where: { id: data.id, workspaceId: workspace.id },
  });
  if (!existing) return { ok: false, error: "Invoice not found." };

  const dueError = validateDateOrder(data.issueDate, data.dueDate, "issue date", "due date");
  if (dueError) return { ok: false, error: dueError };

  const clash = await db.invoice.findFirst({
    where: { workspaceId: workspace.id, number: data.number, id: { not: data.id } },
    select: { id: true },
  });
  if (clash) return { ok: false, error: "Another invoice already uses that number." };

  const itemsData = data.items.map((item, index) => ({
    sortOrder: index,
    description: item.description,
    projectName: cleanText(item.projectName, 240),
    workDate: item.workDate ?? null,
    quantity: item.quantity,
    hourlyRateCents: item.hourlyRateCents,
    amountCents: Math.round(item.quantity * item.hourlyRateCents),
  }));
  const subtotalCents = itemsData.reduce((acc, item) => acc + item.amountCents, 0);
  if (data.discountCents > subtotalCents) {
    return { ok: false, error: "Discount can't be larger than the subtotal." };
  }
  const taxableCents = subtotalCents - data.discountCents;
  const taxCents = Math.round((taxableCents * data.taxRateBps) / 10000);
  const totalCents = taxableCents + taxCents;

  await db.$transaction(async (tx) => {
    await tx.invoice.update({
      where: { id: existing.id },
      data: {
        number: data.number,
        template: data.template,
        accentColor: "#111827",
        projectName: cleanText(data.projectName, 240),
        logo: trimIcon(data.logo),
        businessName: data.businessName,
        businessEmail: cleanText(data.businessEmail, 200),
        businessAddress: cleanText(data.businessAddress, 800),
        businessPhone: cleanText(data.businessPhone, 80),
        businessWebsite: cleanText(data.businessWebsite, 200),
        businessTaxId: cleanText(data.businessTaxId, 80),
        clientName: data.clientName,
        clientEmail: cleanText(data.clientEmail, 200),
        clientAddress: cleanText(data.clientAddress, 800),
        clientPhone: cleanText(data.clientPhone, 80),
        currency: data.currency,
        issueDate: dateKeyToUtc(data.issueDate),
        dueDate: dateKeyToUtc(data.dueDate),
        notes: cleanText(data.notes, 3000),
        terms: cleanText(data.terms, 3000),
        footer: cleanText(data.footer, 600),
        discountLabel: cleanText(data.discountLabel, 80),
        discountCents: data.discountCents,
        taxLabel: cleanText(data.taxLabel, 80),
        taxRateBps: data.taxRateBps,
        taxCents,
        subtotalCents,
        totalCents,
      },
    });
    await tx.invoiceItem.deleteMany({ where: { invoiceId: existing.id } });
    if (itemsData.length > 0) {
      await tx.invoiceItem.createMany({
        data: itemsData.map((item) => ({ ...item, invoiceId: existing.id })),
      });
    }
  });

  revalidateApp();
  return { ok: true, id: existing.id, message: "Invoice saved" };
}

export async function updateInvoiceTemplate(id: string, template: string): Promise<ActionResult> {
  const { workspace } = await requireWorkspace();
  if (!INVOICE_TEMPLATE_VALUES.includes(template as never)) {
    return { ok: false, error: "Choose a valid invoice template." };
  }
  const invoice = await db.invoice.findFirst({
    where: { id, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!invoice) return { ok: false, error: "Invoice not found." };

  await db.invoice.update({ where: { id: invoice.id }, data: { template } });
  revalidateApp();
  return { ok: true, id: invoice.id };
}

export async function updateInvoiceStatus(
  id: string,
  status: "DRAFT" | "SENT" | "PAID",
): Promise<ActionResult> {
  const { workspace } = await requireWorkspace();
  if (!["DRAFT", "SENT", "PAID"].includes(status)) {
    return { ok: false, error: "Choose a valid invoice status." };
  }
  const invoice = await db.invoice.findFirst({ where: { id, workspaceId: workspace.id } });
  if (!invoice) return { ok: false, error: "Invoice not found." };

  const now = new Date();
  await db.invoice.update({
    where: { id: invoice.id },
    data: {
      status,
      sentAt: status === "DRAFT" ? null : (invoice.sentAt ?? now),
      paidAt: status === "PAID" ? (invoice.paidAt ?? now) : null,
    },
  });

  revalidateApp();
  return { ok: true, id: invoice.id };
}

export async function deleteInvoice(id: string): Promise<ActionResult> {
  const { workspace } = await requireWorkspace();
  const invoice = await db.invoice.findFirst({
    where: { id, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!invoice) return { ok: false, error: "Invoice not found." };

  await db.invoice.delete({ where: { id: invoice.id } });
  revalidateApp();
  return { ok: true, id: invoice.id };
}
