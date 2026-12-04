import { NextResponse } from "next/server";
import {
  GOOGLE_STATE_COOKIE,
  GOOGLE_STATE_MAX_AGE,
  buildGoogleAuthorizeUrl,
  googleRedirectUri,
  isGoogleAuthConfigured,
  type GoogleOAuthState,
} from "@/lib/google-auth";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { SITE_URL } from "@/lib/constants";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  // Hostinger's reverse proxy doesn't forward a usable Host header to the
  // Node process, so request.url's origin resolves to the internal bind
  // address rather than the public site — use the known-good constant
  // instead, matching what's registered as the OAuth redirect URI.
  const origin = SITE_URL;

  if (!isGoogleAuthConfigured()) {
    return NextResponse.redirect(new URL("/login?googleError=not_configured", origin));
  }

  const mode = searchParams.get("mode") === "register" ? "register" : "login";
  const role = searchParams.get("role") === "PROFESSIONAL" ? "PROFESSIONAL" : "CUSTOMER";
  const redirect = safeRedirectPath(searchParams.get("redirect")) ?? undefined;
  const label = searchParams.get("label") ?? undefined;
  const nonce = crypto.randomUUID();

  const state: GoogleOAuthState = { nonce, mode, role, redirect, label };
  const authorizeUrl = buildGoogleAuthorizeUrl(googleRedirectUri(origin), nonce);

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(GOOGLE_STATE_COOKIE, JSON.stringify(state), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: GOOGLE_STATE_MAX_AGE,
  });
  return response;
}
