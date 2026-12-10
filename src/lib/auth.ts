import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";

const SESSION_COOKIE = "wira_session";
// Base lifetime of a freshly-issued cookie. Paired with the sliding renewal
// in src/middleware.ts (which re-signs this cookie on active use), an
// account that's used at least once every 30 days effectively never gets
// signed out — matching the mobile app's 30-day rolling refresh token and
// how Facebook/Instagram/TikTok keep active sessions alive indefinitely.
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 30; // 30 days
// Short-lived access token issued to native (NikoWirra) clients alongside a
// revocable refresh token (see src/lib/mobile-auth.ts) — the website never
// uses this, it keeps its 7-day cookie session untouched.
const ACCESS_TOKEN_DURATION_SECONDS = 60 * 15; // 15 minutes

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  userId: string;
  role: "CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "AFFILIATE";
  accountKind: "INDIVIDUAL" | "COMPANY";
  name: string;
  email: string;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function createAccessToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export { ACCESS_TOKEN_DURATION_SECONDS };

export async function setSessionCookie(payload: SessionPayload) {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Same as verifySessionToken, but also exposes the standard `iat` claim —
 * used by the middleware's sliding-session renewal to decide how old the
 * current cookie is, without changing verifySessionToken's widely-used
 * return shape. */
export async function verifySessionTokenWithIat(
  token: string,
): Promise<(SessionPayload & { iat: number }) | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload as unknown as SessionPayload & { iat: number };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  // Native (NikoWirra) clients send an access token as a Bearer header
  // instead of a cookie; checking it first lets every existing route that
  // already calls getSession()/requireUser()/requireRole() etc. support
  // native clients for free. Web requests never send this header, so their
  // behavior is unchanged — they fall through to the cookie check below.
  const headerStore = await headers();
  const authHeader = headerStore.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearerPayload = await verifySessionToken(authHeader.slice(7));
    if (bearerPayload) return bearerPayload;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export { SESSION_COOKIE };
