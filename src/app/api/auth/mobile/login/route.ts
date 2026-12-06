import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { issueTokenPair } from "@/lib/mobile-auth";

// Mobile/desktop (NikoWirra) equivalent of /api/auth/login: same credential
// checks, but returns the token pair in the JSON body instead of setting a
// cookie, since native clients can't rely on an httpOnly browser cookie.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  if (user.isSuspended) {
    return NextResponse.json(
      { error: "This account has been suspended. Contact WIRRA support." },
      { status: 403 }
    );
  }

  if (!user.emailVerifiedAt && !user.phoneVerifiedAt) {
    return NextResponse.json(
      {
        error: "Please verify your email and phone number to activate your account.",
        requiresVerification: true,
        userId: user.id,
      },
      { status: 403 }
    );
  }

  const tokens = await issueTokenPair(
    { userId: user.id, role: user.role, accountKind: user.accountKind, name: user.name, email: user.email },
    request.headers.get("user-agent") ?? undefined
  );

  return NextResponse.json({
    ...tokens,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, accountKind: user.accountKind },
  });
}
