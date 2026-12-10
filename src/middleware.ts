import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, verifySessionTokenWithIat, SESSION_COOKIE } from "@/lib/auth";

// Sliding-session renewal: once the cookie currently on the request is more
// than a day old, any page view re-signs it with a fresh 30-day lifetime —
// so an actively-used account effectively never hits the expiry wall, while
// one that's genuinely abandoned still expires. Capped at once/day so a
// logged-in visitor doesn't get a new Set-Cookie on every single request.
const RENEWAL_THRESHOLD_SECONDS = 60 * 60 * 24;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionTokenWithIat(token) : null;

  const gated = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");

  if (gated && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  let response = NextResponse.next();

  if (gated && session) {
    if (pathname.startsWith("/admin")) {
      if (session.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/dashboard/customer", request.url));
      }
    } else {
      // /dashboard/affiliate is deliberately not restricted here: Customer
      // and Professional accounts can attach an affiliate profile to their
      // existing login, so that route's own layout decides what to show per
      // account instead of middleware redirecting non-AFFILIATE roles away.
      const areaRole: Record<string, string> = {
        "/dashboard/professional": "PROFESSIONAL",
        "/dashboard/customer": "CUSTOMER",
      };
      const roleHome: Record<string, string> = {
        PROFESSIONAL: "/dashboard/professional",
        CUSTOMER: "/dashboard/customer",
        AFFILIATE: "/dashboard/affiliate",
      };
      for (const [prefix, requiredRole] of Object.entries(areaRole)) {
        if (pathname.startsWith(prefix) && session.role !== requiredRole) {
          return NextResponse.redirect(new URL(roleHome[session.role] ?? "/dashboard/customer", request.url));
        }
      }
    }
  }

  if (session) {
    const ageSeconds = Math.floor(Date.now() / 1000) - session.iat;
    if (ageSeconds > RENEWAL_THRESHOLD_SECONDS) {
      const fresh = await createSessionToken({
        userId: session.userId,
        role: session.role,
        accountKind: session.accountKind,
        name: session.name,
        email: session.email,
      });
      response.cookies.set(SESSION_COOKIE, fresh, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
  }

  return response;
}

export const config = {
  // Runs site-wide (not just /dashboard,/admin) so the sliding renewal above
  // covers any page a logged-in user visits, not only their dashboard —
  // excludes static assets and API routes, which don't need it (the mobile
  // app never sends this cookie, and the website's own client code doesn't
  // call any API route expecting a renewed cookie mid-request).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
