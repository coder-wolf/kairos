"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidateApp, requireWorkspace } from "@/lib/authz";
import { sha256Hex } from "@/lib/desktop/auth";
import { db } from "@/lib/db";

export async function authorizeDesktop(formData: FormData) {
  const { user } = await requireWorkspace();

  const challenge = String(formData.get("challenge") ?? "");
  const device = String(formData.get("device") ?? "Mac").slice(0, 80);
  const state = String(formData.get("state") ?? "");

  if (!/^[A-Za-z0-9_-]{32,128}$/.test(challenge)) {
    redirect("/desktop/connect?error=challenge");
  }

  const code = randomBytes(32).toString("base64url");

  await db.desktopHandoff.create({
    data: {
      userId: user.id,
      codeHash: sha256Hex(code),
      challenge,
      deviceName: device || "Mac",
      expiresAt: new Date(Date.now() + 2 * 60 * 1000),
    },
  });

  const params = new URLSearchParams({ code, state });
  redirect(`kairos://auth/callback?${params.toString()}`);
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
