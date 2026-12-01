import { prisma } from "@/lib/prisma";
import { distanceKm } from "@/lib/geo";
import type { AvailabilityType, Prisma } from "@prisma/client";
import type { ProfessionalCardData } from "@/components/ProfessionalCard";

export type ProfessionalSearchParams = {
  categoryId?: string;
  specializationId?: string;
  county?: string;
  countyId?: string;
  constituencyId?: string;
  townId?: string;
  q?: string;
  lat?: number;
  lng?: number;
  ids?: string[];
  verified?: boolean;
  minRating?: number;
  minExperienceYears?: number;
  availabilityType?: AvailabilityType;
  maxDistanceKm?: number;
};

/**
 * Resolves a free-text query against the admin-editable SearchSynonym table
 * (e.g. "fundi wa maji" -> plumbers). Returns null when there's no match, in
 * which case callers fall back to the plain bio/name text search unchanged.
 */
async function resolveSearchSynonym(q: string): Promise<Prisma.ProfessionalProfileWhereInput | null> {
  const synonym = await prisma.searchSynonym.findFirst({
    where: { phrase: { equals: q.trim(), mode: "insensitive" }, isActive: true },
    include: { targets: true },
  });
  if (!synonym || synonym.targets.length === 0) return null;

  const professionIds = synonym.targets.map((t) => t.professionId).filter((id): id is string => !!id);
  const mainCategoryIds = synonym.targets.map((t) => t.mainCategoryId).filter((id): id is string => !!id);
  const skillIds = synonym.targets.map((t) => t.skillId).filter((id): id is string => !!id);

  const or: Prisma.ProfessionalProfileWhereInput[] = [];
  if (professionIds.length > 0) {
    or.push({ categories: { some: { categoryId: { in: professionIds } } } });
  }
  if (mainCategoryIds.length > 0) {
    or.push({
      categories: { some: { category: { subcategory: { mainCategoryId: { in: mainCategoryIds } } } } },
    });
  }
  if (skillIds.length > 0) {
    or.push({ specializations: { some: { specializationId: { in: skillIds } } } });
  }
  return or.length > 0 ? { OR: or } : null;
}

async function buildWhere(params: ProfessionalSearchParams): Promise<Prisma.ProfessionalProfileWhereInput> {
  const where: Prisma.ProfessionalProfileWhereInput = {};
  const andConditions: Prisma.ProfessionalProfileWhereInput[] = [];

  if (params.ids) where.id = { in: params.ids };
  if (params.categoryId) where.categories = { some: { categoryId: params.categoryId } };
  if (params.specializationId) {
    where.specializations = { some: { specializationId: params.specializationId } };
  }
  if (params.county) where.county = { equals: params.county };
  if (params.countyId) where.countyId = params.countyId;
  if (params.constituencyId) where.constituencyId = params.constituencyId;
  if (params.townId) where.townId = params.townId;
  if (params.verified) where.verified = true;
  if (params.minRating != null) where.ratingAvg = { gte: params.minRating };
  if (params.minExperienceYears != null) where.experienceYears = { gte: params.minExperienceYears };
  if (params.availabilityType) where.availabilityType = params.availabilityType;

  if (params.q) {
    const synonymFilter = await resolveSearchSynonym(params.q);
    const textFilter: Prisma.ProfessionalProfileWhereInput = {
      OR: [
        { bio: { contains: params.q } },
        { user: { name: { contains: params.q } } },
      ],
    };
    andConditions.push(synonymFilter ? { OR: [textFilter, synonymFilter] } : textFilter);
  }

  if (andConditions.length > 0) where.AND = andConditions;
  return where;
}

/**
 * Logs a free-text search for admin demand analytics ("popular searches",
 * "professions with no providers"). Only fires when the caller actually
 * typed a query — filter-only browsing (category/location clicks) is not
 * logged, to keep this table's volume bounded to real search intent.
 * Never throws: a logging failure must never break a search response.
 */
async function logSearchIfQuery(params: ProfessionalSearchParams, resultCount: number) {
  if (!params.q) return;
  try {
    await prisma.searchLog.create({
      data: {
        query: params.q.trim().toLowerCase().slice(0, 200),
        categoryId: params.categoryId ?? null,
        countyId: params.countyId ?? null,
        resultCount,
      },
    });
  } catch (error) {
    console.error("Failed to log search query", error);
  }
}

function toCardData(
  p: Prisma.ProfessionalProfileGetPayload<{
    include: { user: { select: { name: true } }; categories: { include: { category: true } } };
  }>,
  params: Pick<ProfessionalSearchParams, "lat" | "lng">,
): ProfessionalCardData {
  const dist =
    params.lat != null && params.lng != null && p.latitude != null && p.longitude != null
      ? distanceKm(params.lat, params.lng, p.latitude, p.longitude)
      : null;
  return {
    id: p.id,
    name: p.user.name,
    bio: p.bio,
    county: p.county,
    town: p.town,
    isOnline: p.isOnline,
    verified: p.verified,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    categories: p.categories.map((c) => c.category.name),
    distanceKm: dist,
    experienceYears: p.experienceYears,
    availabilityType: p.availabilityType,
  };
}

function sortResults(
  results: ProfessionalCardData[],
  params: Pick<ProfessionalSearchParams, "lat" | "lng">,
): ProfessionalCardData[] {
  if (params.lat != null && params.lng != null) {
    return [...results].sort((a, b) => {
      if (a.distanceKm == null) return 1;
      if (b.distanceKm == null) return -1;
      return a.distanceKm - b.distanceKm;
    });
  }
  return [...results].sort((a, b) => {
    if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
    return b.ratingAvg - a.ratingAvg;
  });
}

/**
 * Paginated variant used by listing pages that show a page/pageSize control.
 * Kept separate from searchProfessionals() so that function's return shape
 * (a plain array) never changes for its existing callers.
 */
export async function searchProfessionalsPaginated(
  params: ProfessionalSearchParams & { page?: number; pageSize?: number },
): Promise<{ results: ProfessionalCardData[]; total: number; page: number; pageSize: number; totalPages: number }> {
  const where = await buildWhere(params);
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(60, Math.max(1, params.pageSize ?? 24));

  const [profiles, total] = await Promise.all([
    prisma.professionalProfile.findMany({
      where,
      include: {
        user: { select: { name: true } },
        categories: { include: { category: true } },
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.professionalProfile.count({ where }),
  ]);

  let results = profiles.map((p) => toCardData(p, params));
  if (params.maxDistanceKm != null) {
    results = results.filter((r) => r.distanceKm != null && r.distanceKm <= params.maxDistanceKm!);
  }
  results = sortResults(results, params);

  await logSearchIfQuery(params, total);

  return { results, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function searchProfessionals(
  params: ProfessionalSearchParams
): Promise<ProfessionalCardData[]> {
  const where = await buildWhere(params);

  const profiles = await prisma.professionalProfile.findMany({
    where,
    include: {
      user: { select: { name: true } },
      categories: { include: { category: true } },
    },
    take: 60,
  });

  let results: ProfessionalCardData[] = profiles.map((p) => toCardData(p, params));

  if (params.maxDistanceKm != null) {
    results = results.filter((r) => r.distanceKm != null && r.distanceKm <= params.maxDistanceKm!);
  }

  const sorted = sortResults(results, params);
  await logSearchIfQuery(params, sorted.length);
  return sorted;
}
