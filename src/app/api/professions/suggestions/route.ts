import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { professionSuggestionSchema } from "@/lib/validators";

export async function GET() {
  try {
    const session = await requireRole("PROFESSIONAL");
    const suggestions = await prisma.professionSuggestion.findMany({
      where: { submittedById: session.userId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ suggestions });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole("PROFESSIONAL");
    const body = await request.json().catch(() => null);
    const parsed = professionSuggestionSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");
    }
    const { type, name, subcategoryId, professionId, note } = parsed.data;

    if (type === "PROFESSION" && !subcategoryId) {
      throw new ApiError("Select the subcategory this profession belongs under.");
    }
    if (type === "SKILL" && !professionId) {
      throw new ApiError("Select the profession this skill belongs under.");
    }

    const suggestion = await prisma.professionSuggestion.create({
      data: {
        submittedById: session.userId,
        type,
        name,
        subcategoryId: type === "PROFESSION" ? subcategoryId : null,
        professionId: type === "SKILL" ? professionId : null,
        note: note || null,
      },
    });

    return NextResponse.json({ suggestion });
  } catch (error) {
    return handleApiError(error);
  }
}
