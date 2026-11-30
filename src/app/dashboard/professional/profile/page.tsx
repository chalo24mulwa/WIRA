import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getFullTaxonomyTree } from "@/lib/directory";
import { ProfessionalProfileForm } from "@/components/dashboard/ProfessionalProfileForm";

export default async function ProfessionalProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [mainCategories, counties, profile] = await Promise.all([
    getFullTaxonomyTree(),
    prisma.county.findMany({ orderBy: { name: "asc" }, include: { towns: { orderBy: { name: "asc" } } } }),
    prisma.professionalProfile.findUnique({
      where: { userId: session.userId },
      include: {
        categories: { include: { category: true } },
        specializations: { include: { specialization: true } },
        credentials: { orderBy: { createdAt: "desc" } },
        portfolioPhotos: { orderBy: { createdAt: "desc" } },
        serviceAreas: true,
      },
    }),
  ]);

  if (!profile) redirect("/dashboard/professional");

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-navy">My Profile</h1>
      <ProfessionalProfileForm mainCategories={mainCategories} counties={counties} profile={profile} />
    </div>
  );
}
