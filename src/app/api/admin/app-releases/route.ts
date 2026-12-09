import { NextResponse } from "next/server";
import { randomUUID, createHash } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { logAdminAction } from "@/lib/audit-log";

const MAX_SIZE_BYTES = 300 * 1024 * 1024; // 300MB — generous headroom over today's ~52MB APK / ~19MB MSIX

const EXPECTED_EXTENSION: Record<string, string> = {
  ANDROID: "apk",
  WINDOWS: "msix",
};

export async function GET() {
  try {
    await requireRole("ADMIN");
    const releases = await prisma.appRelease.findMany({
      orderBy: [{ platform: "asc" }, { buildNumber: "desc" }],
      include: { createdByAdmin: { select: { name: true } } },
    });
    return NextResponse.json({ releases });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole("ADMIN");

    const formData = await request.formData();
    const file = formData.get("file");
    const platform = formData.get("platform");
    const version = formData.get("version");
    const buildNumberRaw = formData.get("buildNumber");
    const releaseNotes = formData.get("releaseNotes");
    const minRequirement = formData.get("minRequirement");

    if (platform !== "ANDROID" && platform !== "WINDOWS") {
      throw new ApiError("platform must be ANDROID or WINDOWS.");
    }
    if (!(file instanceof File)) {
      throw new ApiError("No file provided.");
    }
    if (typeof version !== "string" || !version.trim()) {
      throw new ApiError("version is required.");
    }
    const buildNumber = Number(buildNumberRaw);
    if (!Number.isInteger(buildNumber) || buildNumber <= 0) {
      throw new ApiError("buildNumber must be a positive integer.");
    }
    if (file.size > MAX_SIZE_BYTES) {
      throw new ApiError("File is too large (max 300MB).");
    }
    const ext = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";
    if (ext !== EXPECTED_EXTENSION[platform]) {
      throw new ApiError(`A ${platform} release must be a .${EXPECTED_EXTENSION[platform]} file.`);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const checksumSha256 = createHash("sha256").update(buffer).digest("hex");

    const releasesDir = path.join(process.cwd(), "public", "app-releases", platform.toLowerCase());
    await mkdir(releasesDir, { recursive: true });
    const storedFileName = `${randomUUID()}.${ext}`;
    await writeFile(path.join(releasesDir, storedFileName), buffer);

    const release = await prisma.appRelease.create({
      data: {
        platform,
        version: version.trim(),
        buildNumber,
        releaseNotes: typeof releaseNotes === "string" && releaseNotes.trim() ? releaseNotes.trim() : null,
        minRequirement: typeof minRequirement === "string" && minRequirement.trim() ? minRequirement.trim() : null,
        fileName: file.name,
        storagePath: `app-releases/${platform.toLowerCase()}/${storedFileName}`,
        fileSizeBytes: file.size,
        checksumSha256,
        createdByAdminId: session.userId,
      },
    });

    await logAdminAction(session.userId, "APP_RELEASE_UPLOAD", "AppRelease", release.id, {
      platform,
      version: release.version,
      buildNumber,
    });

    return NextResponse.json({ release });
  } catch (error) {
    return handleApiError(error);
  }
}
