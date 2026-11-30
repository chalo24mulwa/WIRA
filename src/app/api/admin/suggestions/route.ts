import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError } from "@/lib/require-session";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const suggestions = await prisma.professionSuggestion.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        submittedBy: { select: { name: true, email: true } },
        subcategory: { include: { mainCategory: true } },
        profession: true,
      },
    });
    return NextResponse.json({ suggestions });
  } catch (error) {
    return handleApiError(error);
  }
}
