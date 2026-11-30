import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/constants";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [mainCategories, counties, verifiedProfiles] = await Promise.all([
    prisma.mainCategory.findMany({
      select: {
        slug: true,
        subcategories: {
          select: {
            slug: true,
            professions: { select: { slug: true } },
          },
        },
      },
    }),
    prisma.county.findMany({
      select: { slug: true, towns: { select: { slug: true } } },
    }),
    // Only real, verified professionals generate a /professionals/[profession]/[location]
    // combination — otherwise the full profession x location cross-product (tens of
    // thousands of mostly-empty pages) would swamp the sitemap.
    prisma.professionalProfile.findMany({
      where: { verified: true },
      select: {
        categories: { select: { category: { select: { slug: true } } } },
        countyRef: { select: { slug: true } },
        townRef: { select: { slug: true } },
      },
    }),
  ]);

  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/services`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/locations`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/search`, changeFrequency: "daily", priority: 0.3 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/faqs`, changeFrequency: "monthly", priority: 0.3 },
  ];

  for (const main of mainCategories) {
    entries.push({ url: `${SITE_URL}/services/${main.slug}`, changeFrequency: "weekly", priority: 0.8 });
    for (const sub of main.subcategories) {
      entries.push({
        url: `${SITE_URL}/services/${main.slug}/${sub.slug}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
      for (const profession of sub.professions) {
        entries.push({
          url: `${SITE_URL}/services/${main.slug}/${sub.slug}/${profession.slug}`,
          changeFrequency: "daily",
          priority: 0.6,
        });
      }
    }
  }

  for (const county of counties) {
    entries.push({ url: `${SITE_URL}/locations/${county.slug}`, changeFrequency: "daily", priority: 0.6 });
    for (const town of county.towns) {
      entries.push({
        url: `${SITE_URL}/locations/${county.slug}/${town.slug}`,
        changeFrequency: "daily",
        priority: 0.5,
      });
    }
  }

  const professionLocationPairs = new Set<string>();
  for (const profile of verifiedProfiles) {
    const locationSlug = profile.townRef?.slug ?? profile.countyRef?.slug;
    if (!locationSlug) continue;
    for (const { category } of profile.categories) {
      professionLocationPairs.add(`${category.slug}/${locationSlug}`);
    }
  }
  for (const pair of professionLocationPairs) {
    entries.push({ url: `${SITE_URL}/professionals/${pair}`, changeFrequency: "daily", priority: 0.5 });
  }

  return entries;
}
