import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function getPreviewSignedIn(): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  const user = await db.user.findUnique({ where: { id: session.userId }, select: { id: true } });
  return Boolean(user);
}
