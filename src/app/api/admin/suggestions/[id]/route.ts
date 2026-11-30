import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { suggestionReviewSchema } from "@/lib/validators";
import { logAdminAction } from "@/lib/audit-log";
import { slugify } from "@/lib/slug";

export async function PATCH(
  request: Request,
  { params }: RouteContext<"/api/admin/suggestions/[id]">
) {
  try {
    const session = await requireRole("ADMIN");
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = suggestionReviewSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const suggestion = await prisma.professionSuggestion.findUnique({ where: { id } });
    if (!suggestion) throw new ApiError("Suggestion not found.", 404);
    if (suggestion.status !== "PENDING") throw new ApiError("This suggestion was already reviewed.");

    if (parsed.data.status === "APPROVED") {
      if (suggestion.type === "PROFESSION" && suggestion.subcategoryId) {
        const slug = slugify(suggestion.name);
        const existing = await prisma.serviceCategory.findUnique({ where: { slug } });
        if (existing) {
          throw new ApiError("A profession with this name already exists.");
        }
        await prisma.serviceCategory.create({
          data: { name: suggestion.name, slug, subcategoryId: suggestion.subcategoryId },
        });
      } else if (suggestion.type === "SKILL" && suggestion.professionId) {
        const existing = await prisma.specialization.findFirst({
          where: { name: suggestion.name, categoryId: suggestion.professionId },
        });
        if (existing) {
          throw new ApiError("This skill already exists for that profession.");
        }
        await prisma.specialization.create({
          data: { name: suggestion.name, categoryId: suggestion.professionId },
        });
      } else {
        throw new ApiError("This suggestion is missing its target category/profession.");
      }
    }

    const updated = await prisma.professionSuggestion.update({
      where: { id },
      data: {
        status: parsed.data.status,
        reviewNote: parsed.data.reviewNote || null,
        reviewedById: session.userId,
        reviewedAt: new Date(),
      },
    });

    await logAdminAction(session.userId, `SUGGESTION_${parsed.data.status}`, "ProfessionSuggestion", id, {
      name: suggestion.name,
      type: suggestion.type,
    });

    return NextResponse.json({ suggestion: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
