import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/app-url";
import { buildGoogleAuthorizationUrl, googleAuthConfigured } from "@/lib/google-auth";

export const dynamic = "force-dynamic";

function validNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export async function GET(request: Request) {
  const base = await getAppUrl();
  if (!googleAuthConfigured()) {
    return NextResponse.redirect(new URL("/login?error=google_unavailable", base));
  }

  const next = validNext(new URL(request.url).searchParams.get("next"));
  const state = randomBytes(24).toString("hex");
  const nonce = randomBytes(24).toString("hex");

  const cookieStore = await cookies();
  const attrs = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 600,
    secure: process.env.NODE_ENV === "production",
  };
  cookieStore.set("kairos_oauth_state", state, attrs);
  cookieStore.set("kairos_oauth_nonce", nonce, attrs);
  cookieStore.set("kairos_oauth_next", next, attrs);

  return NextResponse.redirect(
    buildGoogleAuthorizationUrl({
      state,
      nonce,
      redirectUri: `${base}/api/auth/google/callback`,
    }),
  );
}
