import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { verifyGoogleIdToken } from "@/lib/google-auth";
import { issueTokenPair } from "@/lib/mobile-auth";
import { attributeReferralIfPresent } from "@/lib/affiliate";
import { PLAN_DETAILS } from "@/lib/constants";

// Native equivalent of /api/auth/google + its callback: the app's platform
// Google Sign-In SDK obtains the ID token itself (no browser redirect/state
// cookie needed), and just POSTs it here. Reuses the same verifyGoogleIdToken()
// and user-creation logic as the web flow.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const idToken = body?.idToken;
  const role = body?.role === "PROFESSIONAL" ? "PROFESSIONAL" : "CUSTOMER";
  if (typeof idToken !== "string" || !idToken) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  let identity;
  try {
    identity = await verifyGoogleIdToken(idToken);
  } catch (error) {
    console.error("Mobile Google sign-in failed:", error);
    return NextResponse.json({ error: "Google sign-in failed." }, { status: 401 });
  }

  if (!identity.emailVerified) {
    return NextResponse.json({ error: "Your Google email isn't verified." }, { status: 401 });
  }

  const existing = await prisma.user.findUnique({ where: { email: identity.email } });

  let user;
  if (existing) {
    if (existing.isSuspended) {
      return NextResponse.json(
        { error: "This account has been suspended. Contact WIRRA support." },
        { status: 403 }
      );
    }
    user = await prisma.user.update({
      where: { id: existing.id },
      data: {
        googleId: existing.googleId ?? identity.sub,
        emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
      },
    });
  } else {
    user = await prisma.user.create({
      data: {
        name: identity.name,
        email: identity.email,
        passwordHash: await hashPassword(crypto.randomUUID()),
        googleId: identity.sub,
        role,
        accountKind: "INDIVIDUAL",
        emailVerifiedAt: new Date(),
      },
    });
    await prisma.walletAccount.create({ data: { userId: user.id, balance: 0 } });
    await attributeReferralIfPresent({
      newUserId: user.id,
      newUserEmail: user.email,
      newUserPhoneNormalized: null,
    });
    if (role === "PROFESSIONAL") {
      const professional = await prisma.professionalProfile.create({
        data: { userId: user.id, county: "Nairobi" },
      });
      await prisma.subscription.create({
        data: {
          professionalId: professional.id,
          plan: "FREE",
          creditsTotal: PLAN_DETAILS.FREE.credits,
          periodEnd: new Date(Date.now() + 30 * 86_400_000),
        },
      });
    }
  }

  const tokens = await issueTokenPair(
    { userId: user.id, role: user.role, accountKind: user.accountKind, name: user.name, email: user.email },
    request.headers.get("user-agent") ?? undefined
  );

  return NextResponse.json({
    ...tokens,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, accountKind: user.accountKind },
    requiresProfileCompletion: !user.phone,
  });
}
