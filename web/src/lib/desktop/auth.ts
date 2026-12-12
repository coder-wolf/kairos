import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";

export function sha256Hex(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function base64urlSha256(value: string) {
  return createHash("sha256").update(value).digest("base64url");
}

export function newSecret(prefix: string) {
  return `${prefix}_${randomBytes(32).toString("base64url")}`;
}

export async function requireDevice(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return null;

  const record = await db.desktopToken.findUnique({
    where: { tokenHash: sha256Hex(token) },
    include: { user: { include: { workspace: true } } },
  });
  if (!record || record.revokedAt || !record.user.workspace) return null;

  void db.desktopToken
    .update({ where: { id: record.id }, data: { lastUsedAt: new Date() } })
    .catch(() => {});

  return { record, user: record.user, workspace: record.user.workspace };
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
