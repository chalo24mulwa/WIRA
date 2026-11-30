import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { logAdminAction } from "@/lib/audit-log";

export async function PATCH(
  request: Request,
  { params }: RouteContext<"/api/admin/categories/[id]">
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const level = body?.level;

    if (level === "main") {
      const data: { name?: string; icon?: string | null; sortOrder?: number } = {};
      if (typeof body?.name === "string") data.name = body.name;
      if (typeof body?.icon === "string" || body?.icon === null) data.icon = body.icon;
      if (typeof body?.sortOrder === "number") data.sortOrder = body.sortOrder;
      const updated = await prisma.mainCategory.update({ where: { id }, data });
      await logAdminAction(session.userId, "MAIN_CATEGORY_UPDATED", "MainCategory", id, data);
      return NextResponse.json({ mainCategory: updated });
    }

    if (level === "subcategory") {
      const data: { name?: string; sortOrder?: number } = {};
      if (typeof body?.name === "string") data.name = body.name;
      if (typeof body?.sortOrder === "number") data.sortOrder = body.sortOrder;
      const updated = await prisma.subcategory.update({ where: { id }, data });
      await logAdminAction(session.userId, "SUBCATEGORY_UPDATED", "Subcategory", id, data);
      return NextResponse.json({ subcategory: updated });
    }

    if (level === "profession") {
      const data: { name?: string; subcategoryId?: string; requiresVerification?: boolean } = {};
      if (typeof body?.name === "string") data.name = body.name;
      if (typeof body?.subcategoryId === "string") data.subcategoryId = body.subcategoryId;
      if (typeof body?.requiresVerification === "boolean") data.requiresVerification = body.requiresVerification;
      const updated = await prisma.serviceCategory.update({ where: { id }, data });
      await logAdminAction(session.userId, "PROFESSION_UPDATED", "ServiceCategory", id, data);
      return NextResponse.json({ profession: updated });
    }

    if (level === "skill") {
      const data: { name?: string } = {};
      if (typeof body?.name === "string") data.name = body.name;
      const updated = await prisma.specialization.update({ where: { id }, data });
      await logAdminAction(session.userId, "SKILL_UPDATED", "Specialization", id, data);
      return NextResponse.json({ skill: updated });
    }

    throw new ApiError("Unknown taxonomy level.");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteContext<"/api/admin/categories/[id]">
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;
    const level = new URL(request.url).searchParams.get("level");

    if (level === "skill") {
      await prisma.specialization.delete({ where: { id } });
      await logAdminAction(session.userId, "SKILL_DELETED", "Specialization", id);
      return NextResponse.json({ ok: true });
    }

    if (level === "profession") {
      const count = await prisma.professionalCategory.count({ where: { categoryId: id } });
      if (count > 0) throw new ApiError("Cannot delete a profession that professionals are registered under.");
      await prisma.specialization.deleteMany({ where: { categoryId: id } });
      await prisma.serviceCategory.delete({ where: { id } });
      await logAdminAction(session.userId, "PROFESSION_DELETED", "ServiceCategory", id);
      return NextResponse.json({ ok: true });
    }

    if (level === "subcategory") {
      const count = await prisma.serviceCategory.count({ where: { subcategoryId: id } });
      if (count > 0) throw new ApiError("Cannot delete a subcategory that still has professions in it.");
      await prisma.subcategory.delete({ where: { id } });
      await logAdminAction(session.userId, "SUBCATEGORY_DELETED", "Subcategory", id);
      return NextResponse.json({ ok: true });
    }

    if (level === "main") {
      const count = await prisma.subcategory.count({ where: { mainCategoryId: id } });
      if (count > 0) throw new ApiError("Cannot delete a main category that still has subcategories in it.");
      await prisma.mainCategory.delete({ where: { id } });
      await logAdminAction(session.userId, "MAIN_CATEGORY_DELETED", "MainCategory", id);
      return NextResponse.json({ ok: true });
    }

    throw new ApiError("Unknown taxonomy level.");
  } catch (error) {
    return handleApiError(error);
  }
}
