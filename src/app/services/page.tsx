import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getMainCategories } from "@/lib/directory";
import { DirectoryExplorer } from "@/components/DirectoryExplorer";
import { CategoryIcon } from "@/components/CategoryIcon";

export const metadata: Metadata = {
  title: "Explore Services",
  description:
    "Browse every professional and casual-labour category on WIRRA — from construction and electrical work to cleaning, ICT, events and more. No account needed.",
  alternates: { canonical: "/services" },
};

export const revalidate = 3600;

export default async function ServicesIndexPage() {
  const mainCategories = await getMainCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-navy sm:text-3xl">Explore Services</h1>
      <p className="mt-1 text-navy/60">
        Browse all {mainCategories.length} service categories — no account needed. Tap a
        category to see its subcategories, or go straight to a profession.
      </p>

      <div className="mt-8">
        <DirectoryExplorer mainCategories={mainCategories} />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {mainCategories.map((category) => (
          <Link
            key={category.id}
            href={`/services/${category.slug}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy">
                <CategoryIcon iconName={category.icon} size={20} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-navy">{category.name}</span>
                <span className="block text-xs text-navy/50">
                  {category.subcategories.length} subcategor
                  {category.subcategories.length === 1 ? "y" : "ies"}
                </span>
              </span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-navy/30" />
          </Link>
        ))}
      </div>
    </div>
  );
}
