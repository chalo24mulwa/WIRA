import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { getSubcategoryBySlug } from "@/lib/directory";
import { StructuredData, breadcrumbList } from "@/components/StructuredData";
import { SITE_URL } from "@/lib/constants";

export async function generateMetadata({
  params,
}: PageProps<"/services/[mainCategory]/[subcategory]">): Promise<Metadata> {
  const { mainCategory, subcategory } = await params;
  const result = await getSubcategoryBySlug(mainCategory, subcategory);
  if (!result) return {};
  return {
    title: result.subcategory.name,
    description: `Browse ${result.subcategory.name} professions on WIRRA — real, verified professionals across Kenya.`,
    alternates: { canonical: `/services/${result.mainCategory.slug}/${result.subcategory.slug}` },
  };
}

export const revalidate = 3600;

export default async function SubcategoryPage({
  params,
}: PageProps<"/services/[mainCategory]/[subcategory]">) {
  const { mainCategory: mainCategorySlug, subcategory: subcategorySlug } = await params;
  const result = await getSubcategoryBySlug(mainCategorySlug, subcategorySlug);
  if (!result) notFound();
  const { mainCategory, subcategory } = result;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <StructuredData
        data={breadcrumbList([
          { name: "Explore Services", url: `${SITE_URL}/services` },
          { name: mainCategory.name, url: `${SITE_URL}/services/${mainCategory.slug}` },
          { name: subcategory.name, url: `${SITE_URL}/services/${mainCategory.slug}/${subcategory.slug}` },
        ])}
      />
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-navy/50">
        <Link href="/services" className="hover:text-orange">
          Explore Services
        </Link>
        <ChevronRight size={14} />
        <Link href={`/services/${mainCategory.slug}`} className="hover:text-orange">
          {mainCategory.name}
        </Link>
        <ChevronRight size={14} />
        <span className="text-navy">{subcategory.name}</span>
      </nav>

      <h1 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">{subcategory.name}</h1>
      <p className="mt-1 text-navy/60">
        {subcategory.professions.length} profession{subcategory.professions.length === 1 ? "" : "s"}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {subcategory.professions.map((profession) => (
          <Link
            key={profession.id}
            href={`/services/${mainCategory.slug}/${subcategory.slug}/${profession.slug}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span>
              <span className="block text-sm font-semibold text-navy">{profession.name}</span>
              <span className="block text-xs text-navy/50">
                {profession._count.professionals} professional
                {profession._count.professionals === 1 ? "" : "s"}
              </span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-navy/30" />
          </Link>
        ))}
      </div>

      {subcategory.professions.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center text-navy/60">
          No professions listed yet for this subcategory.
        </div>
      )}
    </div>
  );
}
