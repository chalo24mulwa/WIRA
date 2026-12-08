import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, handleApiError, ApiError } from "@/lib/require-session";

export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const body = await request.json().catch(() => null);
    const token = typeof body?.token === "string" ? body.token : null;
    const platform = typeof body?.platform === "string" ? body.platform : null;
    if (!token || !platform) {
      throw new ApiError("token and platform are required.");
    }

    // A token belongs to whichever account most recently registered it (a
    // device re-registers after every app launch, and may change users on
    // logout/login), so upsert-by-token rather than erroring on a conflict.
    await prisma.deviceToken.upsert({
      where: { token },
      update: { userId: session.userId, platform },
      create: { userId: session.userId, token, platform },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    await requireUser();
    const body = await request.json().catch(() => null);
    const token = typeof body?.token === "string" ? body.token : null;
    if (!token) throw new ApiError("token is required.");

    await prisma.deviceToken.deleteMany({ where: { token } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
