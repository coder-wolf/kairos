"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidateApp, requireWorkspace } from "@/lib/authz";
import { sha256Hex } from "@/lib/desktop/auth";
import { db } from "@/lib/db";

export async function authorizeDesktop(formData: FormData) {
  const { user } = await requireWorkspace();

  const challenge = String(formData.get("challenge") ?? "");
  const device = String(formData.get("device") ?? "Device").slice(0, 80);
  const state = String(formData.get("state") ?? "");
  const requestedRedirect = String(formData.get("redirect") ?? "").trim();
  const redirectTo = /^http:\/\/(127\.0\.0\.1|localhost):\d+\/callback/.test(requestedRedirect)
    ? requestedRedirect
    : "kairos://auth/callback";

  if (!/^[A-Za-z0-9_-]{32,128}$/.test(challenge)) {
    redirect("/desktop/connect?error=challenge");
  }

  const code = randomBytes(32).toString("base64url");

  await db.desktopHandoff.create({
    data: {
      userId: user.id,
      codeHash: sha256Hex(code),
      challenge,
      deviceName: device || "Device",
      expiresAt: new Date(Date.now() + 2 * 60 * 1000),
    },
  });

  const target = new URL(redirectTo);
  target.searchParams.set("code", code);
  target.searchParams.set("state", state);
  redirect(target.toString());
}

export async function revokeDesktopDevice(formData: FormData): Promise<void> {
  const { user } = await requireWorkspace();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await db.desktopToken.updateMany({
    where: { id, userId: user.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  revalidateApp();
}
