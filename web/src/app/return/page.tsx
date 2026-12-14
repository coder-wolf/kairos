import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function CheckoutReturnPage() {
  const session = await getSession();
  redirect(session ? "/billing" : "/#pricing");
}
