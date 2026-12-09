import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { getMainCategoryBySlug } from "@/lib/directory";
import { StructuredData, breadcrumbList } from "@/components/StructuredData";
import { SITE_URL } from "@/lib/constants";

export async function generateMetadata({
  params,
}: PageProps<"/services/[mainCategory]">): Promise<Metadata> {
  const { mainCategory } = await params;
  const category = await getMainCategoryBySlug(mainCategory);
  if (!category) return {};
  return {
    title: category.name,
    description: `Browse ${category.name} professionals on WIRRA by subcategory and profession — real, verified professionals across Kenya.`,
    alternates: { canonical: `/services/${category.slug}` },
  };
}

export const revalidate = 3600;

export default async function MainCategoryPage({
  params,
}: PageProps<"/services/[mainCategory]">) {
  const { mainCategory: mainCategorySlug } = await params;
  const category = await getMainCategoryBySlug(mainCategorySlug);
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <StructuredData
        data={breadcrumbList([
          { name: "Explore Services", url: `${SITE_URL}/services` },
          { name: category.name, url: `${SITE_URL}/services/${category.slug}` },
        ])}
      />
      <nav className="flex items-center gap-1.5 text-sm text-navy/50">
        <Link href="/services" className="hover:text-orange">
          Explore Services
        </Link>
        <ChevronRight size={14} />
        <span className="text-navy">{category.name}</span>
      </nav>

      <h1 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">{category.name}</h1>
      <p className="mt-1 text-navy/60">
        {category.subcategories.length} subcategor
        {category.subcategories.length === 1 ? "y" : "ies"}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {category.subcategories.map((sub) => (
          <Link
            key={sub.id}
            href={`/services/${category.slug}/${sub.slug}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span>
              <span className="block text-sm font-semibold text-navy">{sub.name}</span>
              <span className="block text-xs text-navy/50">
                {sub._count.professions} profession{sub._count.professions === 1 ? "" : "s"}
              </span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-navy/30" />
          </Link>
        ))}
      </div>

      {category.subcategories.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center text-navy/60">
          No subcategories listed yet for this category.
        </div>
      )}
    </div>
  );
}
