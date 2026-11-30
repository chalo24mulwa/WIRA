import { prisma } from "@/lib/prisma";
import { getFullTaxonomyTree } from "@/lib/directory";
import { AddWorkerForm } from "@/components/dashboard/AddWorkerForm";

export default async function AddWorkerPage() {
  const [mainCategories, counties] = await Promise.all([
    getFullTaxonomyTree(),
    prisma.county.findMany({ orderBy: { name: "asc" }, include: { towns: { orderBy: { name: "asc" } } } }),
  ]);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-navy">Register a Worker</h1>
      <p className="mb-6 text-sm text-navy/60">
        Add a professional to your agency&apos;s roster. They&apos;ll appear in search and hiring
        results immediately.
      </p>
      <AddWorkerForm mainCategories={mainCategories} counties={counties} />
    </div>
  );
}
