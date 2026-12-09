import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, ApiError } from "@/lib/require-session";
import { SITE_URL } from "@/lib/constants";

/**
 * Public, unauthenticated — the download page and both apps' update-check
 * call this directly, so the download link/version is never hardcoded
 * anywhere. Only ever returns the latest *published* release per platform.
 */
export async function GET(request: Request) {
  try {
    const platform = new URL(request.url).searchParams.get("platform");
    if (platform !== "ANDROID" && platform !== "WINDOWS") {
      throw new ApiError("platform must be ANDROID or WINDOWS.");
    }

    const release = await prisma.appRelease.findFirst({
      where: { platform, isPublished: true },
      orderBy: { buildNumber: "desc" },
    });

    if (!release) {
      return NextResponse.json({ release: null });
    }

    return NextResponse.json({
      release: {
        id: release.id,
        platform: release.platform,
        version: release.version,
        buildNumber: release.buildNumber,
        releaseNotes: release.releaseNotes,
        minRequirement: release.minRequirement,
        fileName: release.fileName,
        fileSizeBytes: release.fileSizeBytes,
        checksumSha256: release.checksumSha256,
        releaseDate: release.publishedAt,
        downloadUrl: `${SITE_URL}/api/app-releases/download/${release.id}`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
