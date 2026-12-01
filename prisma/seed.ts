import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SERVICE_CATEGORIES } from "../src/lib/constants";
import {
  WIRRA_TAXONOMY,
  LEGACY_CATEGORY_SUBCATEGORY,
  DEFAULT_SKILL_SEEDS,
} from "../src/lib/wirra-taxonomy";
import { KENYA_LOCATIONS } from "../src/lib/kenya-locations";
import { KENYA_CONSTITUENCIES } from "../src/lib/kenya-constituencies";
import { SEARCH_SYNONYM_SEEDS } from "../src/lib/search-synonyms";
import { slugify } from "../src/lib/slug";

const prisma = new PrismaClient();

const ADMIN_EMAIL = "admin@wira.co.ke";
const ADMIN_PASSWORD = "WiraAdmin123!";

async function seedAdmin() {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const now = new Date();
  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: {
      name: "WIRRA Admin",
      email: ADMIN_EMAIL,
      passwordHash,
      role: "ADMIN",
      accountKind: "INDIVIDUAL",
      emailVerifiedAt: now,
      phoneVerifiedAt: now,
    },
  });
  await prisma.walletAccount.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id, balance: 0 },
  });
  console.log(`Admin account ready: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
}

/** Legacy 2-level category/specialization tree. Never removed or reshaped. */
async function seedLegacyCategories() {
  for (const category of SERVICE_CATEGORIES) {
    const created = await prisma.serviceCategory.upsert({
      where: { slug: category.slug },
      update: { name: category.name, icon: category.icon },
      create: {
        name: category.name,
        slug: category.slug,
        icon: category.icon,
      },
    });

    for (const specName of category.specializations) {
      await prisma.specialization.upsert({
        where: { name_categoryId: { name: specName, categoryId: created.id } },
        update: {},
        create: { name: specName, categoryId: created.id },
      });
    }
  }
  console.log(`Seeded ${SERVICE_CATEGORIES.length} legacy categories.`);
}

/** New A-R MainCategory -> Subcategory -> Profession (ServiceCategory) -> Skill tree. */
async function seedDirectoryTaxonomy() {
  let professionCount = 0;
  let skillCount = 0;
  const subcategoryIdByKey = new Map<string, string>(); // "A::Carpentry & Joinery" -> id

  for (const mainCategory of WIRRA_TAXONOMY) {
    const mainCategoryRow = await prisma.mainCategory.upsert({
      where: { code: mainCategory.code },
      update: { name: mainCategory.name, icon: mainCategory.icon },
      create: {
        code: mainCategory.code,
        name: mainCategory.name,
        slug: slugify(mainCategory.name),
        icon: mainCategory.icon,
        sortOrder: mainCategory.code.charCodeAt(0),
      },
    });

    for (const subcategory of mainCategory.subcategories) {
      const subcategorySlug = slugify(subcategory.name);
      const subcategoryRow = await prisma.subcategory.upsert({
        where: { mainCategoryId_slug: { mainCategoryId: mainCategoryRow.id, slug: subcategorySlug } },
        update: { name: subcategory.name },
        create: {
          mainCategoryId: mainCategoryRow.id,
          name: subcategory.name,
          slug: subcategorySlug,
        },
      });
      subcategoryIdByKey.set(`${mainCategory.code}::${subcategory.name}`, subcategoryRow.id);

      for (const profession of subcategory.professions) {
        const professionSlug = slugify(profession.name);
        const professionRow = await prisma.serviceCategory.upsert({
          where: { slug: professionSlug },
          update: {
            subcategoryId: subcategoryRow.id,
            ...(profession.requiresVerification ? { requiresVerification: true } : {}),
          },
          create: {
            name: profession.name,
            slug: professionSlug,
            subcategoryId: subcategoryRow.id,
            requiresVerification: profession.requiresVerification ?? false,
          },
        });
        professionCount += 1;

        for (const skillName of DEFAULT_SKILL_SEEDS) {
          await prisma.specialization.upsert({
            where: { name_categoryId: { name: skillName, categoryId: professionRow.id } },
            update: {},
            create: { name: skillName, categoryId: professionRow.id },
          });
          skillCount += 1;
        }
      }
    }
  }

  // Backfill the 12 legacy ServiceCategory rows onto the new tree, losslessly.
  for (const [legacySlug, target] of Object.entries(LEGACY_CATEGORY_SUBCATEGORY)) {
    const subcategoryId = subcategoryIdByKey.get(`${target.mainCategoryCode}::${target.subcategoryName}`);
    if (!subcategoryId) continue;
    await prisma.serviceCategory.updateMany({
      where: { slug: legacySlug },
      data: { subcategoryId },
    });
  }

  console.log(
    `Seeded ${WIRRA_TAXONOMY.length} main categories, ${professionCount} professions, ~${skillCount} starter skills.`,
  );
}

/** Structured Kenyan county/constituency/town/neighbourhood hierarchy. */
async function seedLocations() {
  let constituencyCount = 0;
  let townCount = 0;
  let neighbourhoodCount = 0;

  for (const county of KENYA_LOCATIONS) {
    const countyRow = await prisma.county.upsert({
      where: { slug: slugify(county.name) },
      update: { name: county.name },
      create: { name: county.name, slug: slugify(county.name) },
    });

    // Kenya's real 290 constituencies, not sub-counties or wards.
    const constituencyIdByName = new Map<string, string>();
    for (const constituencyName of KENYA_CONSTITUENCIES[county.name] ?? []) {
      const constituencySlug = slugify(constituencyName);
      const constituencyRow = await prisma.constituency.upsert({
        where: { countyId_slug: { countyId: countyRow.id, slug: constituencySlug } },
        update: { name: constituencyName },
        create: { countyId: countyRow.id, name: constituencyName, slug: constituencySlug },
      });
      constituencyIdByName.set(constituencyName, constituencyRow.id);
      constituencyCount += 1;
    }

    for (const town of county.towns) {
      const townSlug = slugify(town.name);
      const constituencyId = town.constituencyName
        ? constituencyIdByName.get(town.constituencyName)
        : undefined;
      const townRow = await prisma.town.upsert({
        where: { countyId_slug: { countyId: countyRow.id, slug: townSlug } },
        update: { name: town.name, ...(constituencyId ? { constituencyId } : {}) },
        create: { countyId: countyRow.id, name: town.name, slug: townSlug, constituencyId },
      });
      townCount += 1;

      for (const neighbourhood of town.neighbourhoods ?? []) {
        const neighbourhoodSlug = slugify(neighbourhood.name);
        await prisma.neighbourhood.upsert({
          where: { townId_slug: { townId: townRow.id, slug: neighbourhoodSlug } },
          update: { name: neighbourhood.name },
          create: { townId: townRow.id, name: neighbourhood.name, slug: neighbourhoodSlug },
        });
        neighbourhoodCount += 1;
      }
    }
  }
  console.log(
    `Seeded ${KENYA_LOCATIONS.length} counties, ${constituencyCount} constituencies, ${townCount} towns, and ${neighbourhoodCount} neighbourhoods.`,
  );
}

/**
 * Best-effort, idempotent backfill: matches existing free-text county/town
 * values on ProfessionalProfile / ServiceRequest / HiringRequest against the
 * new structured tables and sets the new FK columns when a match is found.
 * Never errors and never touches the original string columns.
 */
async function backfillLocationReferences() {
  const counties = await prisma.county.findMany();
  const towns = await prisma.town.findMany();
  const countyIdByName = new Map(counties.map((c) => [c.name.toLowerCase().trim(), c.id]));
  const townIdByKey = new Map(towns.map((t) => [`${t.countyId}::${t.name.toLowerCase().trim()}`, t.id]));

  const profiles = await prisma.professionalProfile.findMany({
    where: { countyId: null },
    select: { id: true, county: true, town: true },
  });
  for (const profile of profiles) {
    const countyId = countyIdByName.get(profile.county.toLowerCase().trim());
    if (!countyId) continue;
    const townId = profile.town
      ? townIdByKey.get(`${countyId}::${profile.town.toLowerCase().trim()}`)
      : undefined;
    await prisma.professionalProfile.update({
      where: { id: profile.id },
      data: { countyId, ...(townId ? { townId } : {}) },
    });
  }

  const requests = await prisma.serviceRequest.findMany({
    where: { countyId: null },
    select: { id: true, county: true, town: true },
  });
  for (const request of requests) {
    const countyId = countyIdByName.get(request.county.toLowerCase().trim());
    if (!countyId) continue;
    const townId = request.town
      ? townIdByKey.get(`${countyId}::${request.town.toLowerCase().trim()}`)
      : undefined;
    await prisma.serviceRequest.update({
      where: { id: request.id },
      data: { countyId, ...(townId ? { townId } : {}) },
    });
  }

  const hiringRequests = await prisma.hiringRequest.findMany({
    where: { workLocationCountyId: null },
    select: { id: true, workLocationCounty: true, workLocationTown: true },
  });
  for (const hiring of hiringRequests) {
    const countyId = countyIdByName.get(hiring.workLocationCounty.toLowerCase().trim());
    if (!countyId) continue;
    const townId = hiring.workLocationTown
      ? townIdByKey.get(`${countyId}::${hiring.workLocationTown.toLowerCase().trim()}`)
      : undefined;
    await prisma.hiringRequest.update({
      where: { id: hiring.id },
      data: { workLocationCountyId: countyId, ...(townId ? { workLocationTownId: townId } : {}) },
    });
  }

  console.log(
    `Backfilled location references on ${profiles.length} profiles, ${requests.length} service requests, ${hiringRequests.length} hiring requests (best-effort match).`,
  );
}

/** Admin-editable Swahili/Sheng search-synonym table (5 starter phrases). */
async function seedSearchSynonyms() {
  let targetCount = 0;
  for (const seed of SEARCH_SYNONYM_SEEDS) {
    const synonym = await prisma.searchSynonym.upsert({
      where: { phrase: seed.phrase },
      update: {},
      create: { phrase: seed.phrase },
    });

    // Idempotent re-seeding: clear and recreate this synonym's targets.
    await prisma.searchSynonymTarget.deleteMany({ where: { synonymId: synonym.id } });

    for (const professionSlug of seed.professionSlugs ?? []) {
      const profession = await prisma.serviceCategory.findUnique({ where: { slug: professionSlug } });
      if (!profession) continue;
      await prisma.searchSynonymTarget.create({
        data: { synonymId: synonym.id, professionId: profession.id },
      });
      targetCount += 1;
    }

    for (const mainCategoryCode of seed.mainCategoryCodes ?? []) {
      const mainCategory = await prisma.mainCategory.findUnique({ where: { code: mainCategoryCode } });
      if (!mainCategory) continue;
      await prisma.searchSynonymTarget.create({
        data: { synonymId: synonym.id, mainCategoryId: mainCategory.id },
      });
      targetCount += 1;
    }
  }
  console.log(`Seeded ${SEARCH_SYNONYM_SEEDS.length} search synonyms with ${targetCount} targets.`);
}

async function main() {
  await seedAdmin();
  await seedLegacyCategories();
  await seedDirectoryTaxonomy();
  await seedLocations();
  await backfillLocationReferences();
  await seedSearchSynonyms();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
