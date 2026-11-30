import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, handleApiError } from "@/lib/require-session";

export async function GET() {
  try {
    await requireRole("ADMIN");

    const [topSearchesRaw, zeroResultSearchesRaw, professions, mainCategories] = await Promise.all([
      prisma.searchLog.groupBy({
        by: ["query"],
        _count: { query: true },
        _avg: { resultCount: true },
        orderBy: { _count: { query: "desc" } },
        take: 20,
      }),
      prisma.searchLog.groupBy({
        by: ["query"],
        where: { resultCount: 0 },
        _count: { query: true },
        orderBy: { _count: { query: "desc" } },
        take: 20,
      }),
      prisma.serviceCategory.findMany({
        select: { id: true, name: true, slug: true, _count: { select: { professionals: true } } },
      }),
      prisma.mainCategory.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
          subcategories: {
            select: {
              professions: { select: { _count: { select: { professionals: true } } } },
            },
          },
        },
      }),
    ]);

    const topSearches = topSearchesRaw.map((row) => ({
      query: row.query,
      count: row._count.query,
      avgResultCount: row._avg.resultCount ?? 0,
    }));

    const zeroResultSearches = zeroResultSearchesRaw.map((row) => ({
      query: row.query,
      count: row._count.query,
    }));

    const professionDemand = professions
      .map((p) => ({ id: p.id, name: p.name, slug: p.slug, professionalCount: p._count.professionals }))
      .sort((a, b) => b.professionalCount - a.professionalCount);

    const zeroProviderCount = professionDemand.filter((p) => p.professionalCount === 0).length;
    const topProfessions = professionDemand.slice(0, 10);
    const zeroProviderProfessions = professionDemand.filter((p) => p.professionalCount === 0).slice(0, 20);

    const categoryDemand = mainCategories
      .map((main) => ({
        id: main.id,
        name: main.name,
        slug: main.slug,
        professionalCount: main.subcategories.reduce(
          (subTotal, sub) =>
            subTotal + sub.professions.reduce((profTotal, prof) => profTotal + prof._count.professionals, 0),
          0,
        ),
      }))
      .sort((a, b) => b.professionalCount - a.professionalCount);

    return NextResponse.json({
      topSearches,
      zeroResultSearches,
      topProfessions,
      zeroProviderProfessions,
      zeroProviderCount,
      totalProfessions: professionDemand.length,
      categoryDemand,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
