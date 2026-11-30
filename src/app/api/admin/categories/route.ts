import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { mainCategorySchema, subcategorySchema, professionSchema, skillSchema } from "@/lib/validators";
import { logAdminAction } from "@/lib/audit-log";
import { slugify } from "@/lib/slug";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const mainCategories = await prisma.mainCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        subcategories: {
          orderBy: { sortOrder: "asc" },
          include: {
            professions: {
              orderBy: { name: "asc" },
              include: {
                specializations: { orderBy: { name: "asc" } },
                _count: { select: { professionals: true } },
              },
            },
          },
        },
      },
    });
    return NextResponse.json({ mainCategories });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * One endpoint for all four taxonomy levels (main category / subcategory /
 * profession / skill) — the body's `level` field selects which validator and
 * table to use, keeping the admin category CRUD to a manageable file count.
 */
export async function POST(request: Request) {
  try {
    const session = await requireRole("ADMIN");
    const body = await request.json().catch(() => null);
    const level = body?.level;

    if (level === "main") {
      const parsed = mainCategorySchema.safeParse(body);
      if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
      const slug = slugify(parsed.data.name);
      if (await prisma.mainCategory.findUnique({ where: { slug } })) {
        throw new ApiError("A main category with this name already exists.");
      }
      const created = await prisma.mainCategory.create({
        data: {
          code: parsed.data.code.toUpperCase(),
          name: parsed.data.name,
          slug,
          icon: parsed.data.icon || null,
          sortOrder: parsed.data.sortOrder ?? 0,
        },
      });
      await logAdminAction(session.userId, "MAIN_CATEGORY_CREATED", "MainCategory", created.id, { name: created.name });
      return NextResponse.json({ mainCategory: created });
    }

    if (level === "subcategory") {
      const parsed = subcategorySchema.safeParse(body);
      if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
      const slug = slugify(parsed.data.name);
      const existing = await prisma.subcategory.findUnique({
        where: { mainCategoryId_slug: { mainCategoryId: parsed.data.mainCategoryId, slug } },
      });
      if (existing) throw new ApiError("A subcategory with this name already exists in that main category.");
      const created = await prisma.subcategory.create({
        data: {
          mainCategoryId: parsed.data.mainCategoryId,
          name: parsed.data.name,
          slug,
          sortOrder: parsed.data.sortOrder ?? 0,
        },
      });
      await logAdminAction(session.userId, "SUBCATEGORY_CREATED", "Subcategory", created.id, { name: created.name });
      return NextResponse.json({ subcategory: created });
    }

    if (level === "profession") {
      const parsed = professionSchema.safeParse(body);
      if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
      const slug = slugify(parsed.data.name);
      if (await prisma.serviceCategory.findUnique({ where: { slug } })) {
        throw new ApiError("A profession with this name already exists.");
      }
      const created = await prisma.serviceCategory.create({
        data: {
          name: parsed.data.name,
          slug,
          subcategoryId: parsed.data.subcategoryId,
          requiresVerification: parsed.data.requiresVerification ?? false,
        },
      });
      await logAdminAction(session.userId, "PROFESSION_CREATED", "ServiceCategory", created.id, { name: created.name });
      return NextResponse.json({ profession: created });
    }

    if (level === "skill") {
      const parsed = skillSchema.safeParse(body);
      if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
      const existing = await prisma.specialization.findFirst({
        where: { name: parsed.data.name, categoryId: parsed.data.categoryId },
      });
      if (existing) throw new ApiError("This skill already exists for that profession.");
      const created = await prisma.specialization.create({
        data: { name: parsed.data.name, categoryId: parsed.data.categoryId },
      });
      await logAdminAction(session.userId, "SKILL_CREATED", "Specialization", created.id, { name: created.name });
      return NextResponse.json({ skill: created });
    }

    throw new ApiError("Unknown taxonomy level.");
  } catch (error) {
    return handleApiError(error);
  }
}
