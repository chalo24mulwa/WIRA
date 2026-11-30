import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { logAdminAction } from "@/lib/audit-log";

export async function PATCH(
  request: Request,
  { params }: RouteContext<"/api/admin/synonyms/[id]">
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;
    const body = await request.json().catch(() => null);

    const data: { isActive?: boolean; phrase?: string } = {};
    if (typeof body?.isActive === "boolean") data.isActive = body.isActive;
    if (typeof body?.phrase === "string" && body.phrase.trim().length >= 2) {
      data.phrase = body.phrase.toLowerCase().trim();
    }

    const synonym = await prisma.searchSynonym.update({ where: { id }, data });
    await logAdminAction(session.userId, "SYNONYM_UPDATED", "SearchSynonym", id, data);
    return NextResponse.json({ synonym });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/admin/synonyms/[id]">
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;
    const existing = await prisma.searchSynonym.findUnique({ where: { id } });
    if (!existing) throw new ApiError("Synonym not found.", 404);

    await prisma.searchSynonymTarget.deleteMany({ where: { synonymId: id } });
    await prisma.searchSynonym.delete({ where: { id } });
    await logAdminAction(session.userId, "SYNONYM_DELETED", "SearchSynonym", id, { phrase: existing.phrase });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
