import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError, ApiError } from "@/lib/require-session";
import { searchSynonymSchema } from "@/lib/validators";
import { logAdminAction } from "@/lib/audit-log";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const synonyms = await prisma.searchSynonym.findMany({
      orderBy: { phrase: "asc" },
      include: { targets: { include: { profession: true, mainCategory: true, skill: true } } },
    });
    return NextResponse.json({ synonyms });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole("ADMIN");
    const body = await request.json().catch(() => null);
    const parsed = searchSynonymSchema.safeParse(body);
    if (!parsed.success) throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid input");

    const phrase = parsed.data.phrase.toLowerCase().trim();
    const existing = await prisma.searchSynonym.findUnique({ where: { phrase } });
    if (existing) throw new ApiError("A synonym with this phrase already exists.");

    const professions = await prisma.serviceCategory.findMany({
      where: { name: { in: parsed.data.professionNames, mode: "insensitive" } },
    });
    if (professions.length === 0) {
      throw new ApiError("None of those profession names matched an existing profession.");
    }

    const synonym = await prisma.searchSynonym.create({
      data: {
        phrase,
        targets: { create: professions.map((p) => ({ professionId: p.id })) },
      },
      include: { targets: { include: { profession: true } } },
    });

    await logAdminAction(session.userId, "SYNONYM_CREATED", "SearchSynonym", synonym.id, { phrase: synonym.phrase });

    return NextResponse.json({ synonym });
  } catch (error) {
    return handleApiError(error);
  }
}
