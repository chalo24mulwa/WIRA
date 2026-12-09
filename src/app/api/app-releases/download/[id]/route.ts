import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { handleApiError, ApiError } from "@/lib/require-session";

const CONTENT_TYPE: Record<string, string> = {
  ANDROID: "application/vnd.android.package-archive",
  WINDOWS: "application/msix",
};

/**
 * Public, unauthenticated — anyone with a published release's id can
 * download it (that's the point), but an unpublished or deleted release's
 * id 404s even if someone kept an old link, since "published" is the only
 * thing that controls public access here.
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/app-releases/download/[id]">) {
  try {
    const { id } = await params;
    const release = await prisma.appRelease.findUnique({ where: { id } });
    if (!release || !release.isPublished) {
      throw new ApiError("Release not found.", 404);
    }

    const buffer = await readFile(path.join(process.cwd(), "public", release.storagePath));
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": CONTENT_TYPE[release.platform] ?? "application/octet-stream",
        "Content-Disposition": `attachment; filename="${release.fileName}"`,
        "Content-Length": String(release.fileSizeBytes),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
