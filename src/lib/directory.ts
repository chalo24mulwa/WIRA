import { prisma } from "@/lib/prisma";

export async function getMainCategories() {
  return prisma.mainCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      subcategories: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { professions: true } } },
      },
    },
  });
}

export async function getMainCategoryBySlug(slug: string) {
  return prisma.mainCategory.findUnique({
    where: { slug },
    include: {
      subcategories: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { professions: true } } },
      },
    },
  });
}

export async function getSubcategoryBySlug(mainCategorySlug: string, subcategorySlug: string) {
  const mainCategory = await prisma.mainCategory.findUnique({ where: { slug: mainCategorySlug } });
  if (!mainCategory) return null;

  const subcategory = await prisma.subcategory.findUnique({
    where: { mainCategoryId_slug: { mainCategoryId: mainCategory.id, slug: subcategorySlug } },
    include: {
      professions: {
        orderBy: { name: "asc" },
        include: { _count: { select: { professionals: true } } },
      },
    },
  });
  if (!subcategory) return null;

  return { mainCategory, subcategory };
}

export async function getProfessionBySlug(
  mainCategorySlug: string,
  subcategorySlug: string,
  professionSlug: string,
) {
  const location = await getSubcategoryBySlug(mainCategorySlug, subcategorySlug);
  if (!location) return null;

  const profession = await prisma.serviceCategory.findUnique({
    where: { slug: professionSlug },
    include: { specializations: { orderBy: { name: "asc" } } },
  });
  if (!profession || profession.subcategoryId !== location.subcategory.id) return null;

  return { mainCategory: location.mainCategory, subcategory: location.subcategory, profession };
}

export async function getProfessionBySlugOnly(professionSlug: string) {
  return prisma.serviceCategory.findUnique({
    where: { slug: professionSlug },
    include: {
      specializations: { orderBy: { name: "asc" } },
      subcategory: { include: { mainCategory: true } },
    },
  });
}

export async function getCounties() {
  return prisma.county.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { towns: true, professionalProfiles: true } } },
  });
}

export async function getCountyBySlug(slug: string) {
  return prisma.county.findUnique({
    where: { slug },
    include: {
      towns: {
        orderBy: { name: "asc" },
        include: { _count: { select: { professionalProfiles: true } } },
      },
    },
  });
}

export async function getTownBySlug(countySlug: string, townSlug: string) {
  const county = await prisma.county.findUnique({ where: { slug: countySlug } });
  if (!county) return null;

  const town = await prisma.town.findUnique({
    where: { countyId_slug: { countyId: county.id, slug: townSlug } },
    include: { neighbourhoods: { orderBy: { name: "asc" } } },
  });
  if (!town) return null;

  return { county, town };
}

export async function getTownBySlugOnly(townSlug: string) {
  return prisma.town.findFirst({
    where: { slug: townSlug },
    include: { county: true },
  });
}

/** One representative, real profession per main category, for homepage variety. */
export async function getPopularProfessionsSample(limit = 12) {
  const mainCategories = await prisma.mainCategory.findMany({
    orderBy: { sortOrder: "asc" },
    take: limit,
    include: {
      subcategories: {
        orderBy: { sortOrder: "asc" },
        take: 1,
        include: {
          professions: {
            orderBy: { name: "asc" },
            take: 1,
            include: { _count: { select: { professionals: true } } },
          },
        },
      },
    },
  });

  return mainCategories.flatMap((mc) =>
    mc.subcategories.flatMap((sub) =>
      sub.professions.map((profession) => ({
        profession,
        subcategorySlug: sub.slug,
        mainCategorySlug: mc.slug,
      })),
    ),
  );
}

/** Category Q — "General Casual Labour & On-Demand Workers" — spotlighted per spec. */
export async function getCasualLabourSpotlight(limit = 8) {
  const mainCategory = await prisma.mainCategory.findUnique({
    where: { code: "Q" },
    include: {
      subcategories: {
        orderBy: { sortOrder: "asc" },
        include: {
          professions: {
            orderBy: { name: "asc" },
            include: { _count: { select: { professionals: true } } },
          },
        },
      },
    },
  });
  if (!mainCategory) return null;

  const professions = mainCategory.subcategories
    .flatMap((sub) => sub.professions.map((profession) => ({ profession, subcategorySlug: sub.slug })))
    .slice(0, limit);

  return { mainCategory, professions };
}

/** Counties with at least one town, for the homepage location teaser. */
export async function getPopularCountiesWithTowns(limit = 8) {
  return prisma.county.findMany({
    orderBy: { name: "asc" },
    take: limit,
    include: { towns: { orderBy: { name: "asc" }, take: 3 } },
  });
}

/** The full 4-level tree, used by the professional registration picker. */
export async function getFullTaxonomyTree() {
  return prisma.mainCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      subcategories: {
        orderBy: { sortOrder: "asc" },
        include: {
          professions: {
            orderBy: { name: "asc" },
            include: { specializations: { orderBy: { name: "asc" } } },
          },
        },
      },
    },
  });
}

/**
 * The full County -> Constituency -> Town tree, for the County->Constituency
 * ->Town cascading selector used across customer/professional profiles,
 * service requests and hiring requests.
 */
export async function getFullLocationTree() {
  return prisma.county.findMany({
    orderBy: { name: "asc" },
    include: {
      constituencies: {
        orderBy: { name: "asc" },
        include: { towns: { orderBy: { name: "asc" } } },
      },
    },
  });
}

export async function getRecentlyJoinedVerifiedProfessionals(limit = 6) {
  return prisma.professionalProfile.findMany({
    where: { verified: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      user: { select: { name: true } },
      categories: { include: { category: true } },
    },
  });
}
