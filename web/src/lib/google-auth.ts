import "server-only";

import { createRemoteJWKSet, jwtVerify } from "jose";

/**
 * Sign in with Google (OAuth 2.0 + OpenID Connect, authorization code flow).
 *
 * Configured via GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET (see .env.example
 * for the redirect URIs to register). When unset, the Google button is
 * hidden and the start route redirects back to /login.
 */

export function googleAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

function getConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Google sign-in is not configured.");
  return { clientId, clientSecret };
}

export function buildGoogleAuthorizationUrl({
  state,
  nonce,
  redirectUri,
}: {
  state: string;
  nonce: string;
  redirectUri: string;
}) {
  const { clientId } = getConfig();
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    scope: "openid email profile",
    redirect_uri: redirectUri,
    state,
    nonce,
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode(code: string, redirectUri: string) {
  const { clientId, clientSecret } = getConfig();
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!response.ok) throw new Error(`Google token exchange failed (${response.status}).`);
  const data = (await response.json()) as { id_token?: string };
  if (!data.id_token) throw new Error("Google token response had no ID token.");
  return data.id_token;
}

export type GoogleProfile = {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
};

const googleJwks = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export async function verifyGoogleIdToken(
  idToken: string,
  expectedNonce: string,
): Promise<GoogleProfile> {
  const { clientId } = getConfig();
  const { payload } = await jwtVerify(idToken, googleJwks, { audience: clientId });
  if (payload.iss !== "https://accounts.google.com" && payload.iss !== "accounts.google.com") {
    throw new Error("Google ID token has an unexpected issuer.");
  }
  if (typeof expectedNonce === "string" && expectedNonce && payload.nonce !== expectedNonce) {
    throw new Error("Google ID token nonce mismatch.");
  }
  const sub = typeof payload.sub === "string" ? payload.sub : "";
  const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
  if (!sub || !email) throw new Error("Google ID token is missing subject or email.");
  const emailVerified = payload.email_verified === true || payload.email_verified === "true";
  const given = typeof payload.given_name === "string" ? payload.given_name : "";
  const name =
    (typeof payload.name === "string" && payload.name.trim()) ||
    given ||
    email.split("@")[0] ||
    "Kairos user";
  return { sub, email, emailVerified, name: name.slice(0, 80) };
}
