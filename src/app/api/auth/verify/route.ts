import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { verifyAccountSchema } from "@/lib/validators";
import { consumeVerificationCode, VerificationError } from "@/lib/verification";
import { markReferralEligible } from "@/lib/affiliate";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = verifyAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { userId, emailCode, phoneCode } = parsed.data;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const updates: { emailVerifiedAt?: Date; phoneVerifiedAt?: Date } = {};

  try {
    if (emailCode && !user.emailVerifiedAt) {
      await consumeVerificationCode(userId, "EMAIL_VERIFY", emailCode);
      updates.emailVerifiedAt = new Date();
    }
    if (phoneCode && !user.phoneVerifiedAt) {
      await consumeVerificationCode(userId, "PHONE_VERIFY", phoneCode);
      updates.phoneVerifiedAt = new Date();
    }
  } catch (error) {
    if (error instanceof VerificationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }

  // Verifying either channel is enough to activate the account — the other
  // stays unverified (it's never auto-marked) and can be confirmed later.
  if (Object.keys(updates).length === 0 && !user.emailVerifiedAt && !user.phoneVerifiedAt) {
    return NextResponse.json({ error: "Enter the verification code." }, { status: 400 });
  }

  const updated = Object.keys(updates).length > 0
    ? await prisma.user.update({ where: { id: userId }, data: updates })
    : user;

  await markReferralEligible(updated.id);

  await setSessionCookie({
    userId: updated.id,
    role: updated.role,
    accountKind: updated.accountKind,
    name: updated.name,
    email: updated.email,
  });

  return NextResponse.json({
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      accountKind: updated.accountKind,
    },
  });
}
