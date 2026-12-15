import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/app-url";
import { db } from "@/lib/db";
import {
  exchangeGoogleCode,
  googleAuthConfigured,
  verifyGoogleIdToken,
} from "@/lib/google-auth";
import { createSession, setThemeCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

function validNext(value: string | undefined) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export async function GET(request: Request) {
  const base = await getAppUrl();
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("kairos_oauth_state")?.value;
  const nonce = cookieStore.get("kairos_oauth_nonce")?.value ?? "";
  const next = validNext(cookieStore.get("kairos_oauth_next")?.value);
  cookieStore.delete("kairos_oauth_state");
  cookieStore.delete("kairos_oauth_nonce");
  cookieStore.delete("kairos_oauth_next");

  const fail = () =>
    NextResponse.redirect(
      new URL(
        `/login?error=google_failed${next !== "/dashboard" ? `&next=${encodeURIComponent(next)}` : ""}`,
        base,
      ),
    );

  if (!googleAuthConfigured()) return fail();

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (
    url.searchParams.get("error") ||
    !code ||
    !expectedState ||
    !nonce ||
    state !== expectedState
  ) {
    return fail();
  }

  try {
    const idToken = await exchangeGoogleCode(code, `${base}/api/auth/google/callback`);
    const profile = await verifyGoogleIdToken(idToken, nonce);
    if (!profile.emailVerified) return fail();

    let user = await db.user.findUnique({ where: { googleSub: profile.sub } });
    if (!user) {
      const byEmail = await db.user.findUnique({ where: { email: profile.email } });
      if (byEmail) {
        // Google verified ownership of this email address, so linking the
        // Google identity to the existing password account is safe.
        user = await db.user.update({
          where: { id: byEmail.id },
          data: {
            googleSub: profile.sub,
            emailVerifiedAt: byEmail.emailVerifiedAt ?? new Date(),
          },
        });
      } else {
        const first = profile.name.split(" ")[0] || "Kairos";
        user = await db.user.create({
          data: {
            name: profile.name,
            email: profile.email,
            googleSub: profile.sub,
            passwordHash: null,
            emailVerifiedAt: new Date(),
            workspace: {
              create: {
                name: `${first}'s Workspace`,
                icon: "🌿",
              },
            },
          },
        });
      }
    }

    await createSession(user.id, user.sessionVersion);
    await setThemeCookie(user.theme);
    return NextResponse.redirect(new URL(next, base));
  } catch (error) {
    console.error("Google sign-in failed", error);
    return fail();
  }
}
