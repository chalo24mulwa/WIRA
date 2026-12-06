import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { createAccessToken, ACCESS_TOKEN_DURATION_SECONDS, type SessionPayload } from "@/lib/auth";

export const REFRESH_TOKEN_TTL_DAYS = 30;

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function issueTokenPair(payload: SessionPayload, deviceInfo?: string) {
  const accessToken = await createAccessToken(payload);
  const refreshToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 86_400_000);

  await prisma.refreshToken.create({
    data: {
      userId: payload.userId,
      tokenHash: hashToken(refreshToken),
      deviceInfo: deviceInfo ?? null,
      expiresAt,
    },
  });

  return { accessToken, refreshToken, expiresIn: ACCESS_TOKEN_DURATION_SECONDS };
}

/** Rotates a refresh token: the old one is revoked and a brand-new pair is issued. */
export async function rotateRefreshToken(refreshToken: string) {
  const record = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(refreshToken) } });
  if (!record || record.revokedAt || record.expiresAt < new Date()) {
    return null;
  }

  const user = await prisma.user.findUnique({ where: { id: record.userId } });
  if (!user || user.isSuspended) return null;

  await prisma.refreshToken.update({ where: { id: record.id }, data: { revokedAt: new Date() } });

  const payload: SessionPayload = {
    userId: user.id,
    role: user.role,
    accountKind: user.accountKind,
    name: user.name,
    email: user.email,
  };
  return issueTokenPair(payload, record.deviceInfo ?? undefined);
}

export async function revokeRefreshToken(refreshToken: string) {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
