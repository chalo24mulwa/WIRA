import { NextResponse } from "next/server";
import { unlink } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { logAdminAction } from "@/lib/audit-log";

export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/app-releases/[id]">) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;
    const body = await request.json().catch(() => null);
    if (typeof body?.isPublished !== "boolean") {
      throw new ApiError("isPublished (boolean) is required.");
    }

    const existing = await prisma.appRelease.findUnique({ where: { id } });
    if (!existing) throw new ApiError("Release not found.", 404);

    const release = await prisma.appRelease.update({
      where: { id },
      data: {
        isPublished: body.isPublished,
        publishedAt: body.isPublished ? new Date() : null,
      },
    });

    await logAdminAction(
      session.userId,
      body.isPublished ? "APP_RELEASE_PUBLISH" : "APP_RELEASE_UNPUBLISH",
      "AppRelease",
      release.id,
      { platform: release.platform, version: release.version, buildNumber: release.buildNumber }
    );

    return NextResponse.json({ release });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/admin/app-releases/[id]">) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;

    const existing = await prisma.appRelease.findUnique({ where: { id } });
    if (!existing) throw new ApiError("Release not found.", 404);

    await prisma.appRelease.delete({ where: { id } });
    await unlink(path.join(process.cwd(), "public", existing.storagePath)).catch(() => {
      // Best-effort — the DB row is the source of truth for what's "published"; a
      // leftover orphaned file on disk is a disk-space cleanup issue, not a correctness one.
    });

    await logAdminAction(session.userId, "APP_RELEASE_DELETE", "AppRelease", id, {
      platform: existing.platform,
      version: existing.version,
      buildNumber: existing.buildNumber,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
