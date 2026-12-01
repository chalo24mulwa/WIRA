import type { Prisma } from "@prisma/client";

type TaxonomyUpdate = {
  categoryIds: string[];
  specializationIds?: string[];
  serviceAreas?: { countyId: string; constituencyId?: string; townId?: string }[];
};

/**
 * Shared replace-on-save for a professional's categories/specializations/
 * service areas. Used by both the self-service profile form and the agency
 * worker-management flow so the two stop drifting apart.
 */
export async function replaceProfessionalTaxonomy(
  tx: Prisma.TransactionClient,
  professionalId: string,
  update: TaxonomyUpdate,
) {
  await tx.professionalCategory.deleteMany({ where: { professionalId } });
  await tx.professionalCategory.createMany({
    data: update.categoryIds.map((categoryId) => ({ professionalId, categoryId })),
  });

  await tx.professionalSpecialization.deleteMany({ where: { professionalId } });
  if (update.specializationIds?.length) {
    await tx.professionalSpecialization.createMany({
      data: update.specializationIds.map((specializationId) => ({ professionalId, specializationId })),
    });
  }

  if (update.serviceAreas) {
    await tx.professionalServiceArea.deleteMany({ where: { professionalId } });
    if (update.serviceAreas.length > 0) {
      await tx.professionalServiceArea.createMany({
        data: update.serviceAreas.map((area) => ({
          professionalId,
          countyId: area.countyId,
          constituencyId: area.constituencyId || null,
          townId: area.townId || null,
        })),
      });
    }
  }
}
