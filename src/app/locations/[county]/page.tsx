import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, MapPin } from "lucide-react";
import { getCountyBySlug } from "@/lib/directory";
import { searchProfessionalsPaginated } from "@/lib/search-professionals";
import { ProfessionalCard } from "@/components/ProfessionalCard";
import { Pagination } from "@/components/Pagination";
import { StructuredData, breadcrumbList } from "@/components/StructuredData";
import { SITE_URL } from "@/lib/constants";

export async function generateMetadata({
  params,
}: PageProps<"/locations/[county]">): Promise<Metadata> {
  const { county } = await params;
  const result = await getCountyBySlug(county);
  if (!result) return {};
  return {
    title: `Professionals in ${result.name}`,
    description: `Find verified professionals and casual workers in ${result.name} county on WIRRA.`,
    alternates: { canonical: `/locations/${result.slug}` },
  };
}

export const revalidate = 300;

export default async function CountyPage({
  params,
  searchParams,
}: PageProps<"/locations/[county]">) {
  const { county: countySlug } = await params;
  const county = await getCountyBySlug(countySlug);
  if (!county) notFound();

  const sp = await searchParams;
  const pageParam = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const page = pageParam ? parseInt(pageParam, 10) : 1;

  const { results: professionals, total, totalPages } = await searchProfessionalsPaginated({
    countyId: county.id,
    page,
  });

  const structuredData = breadcrumbList([
    { name: "Browse by Location", url: `${SITE_URL}/locations` },
    { name: county.name, url: `${SITE_URL}/locations/${county.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <StructuredData data={structuredData} />
      <nav className="flex items-center gap-1.5 text-sm text-navy/50">
        <Link href="/locations" className="hover:text-orange">
          Browse by Location
        </Link>
        <ChevronRight size={14} />
        <span className="text-navy">{county.name}</span>
      </nav>

      <h1 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">{county.name} County</h1>
      <p className="mt-1 text-navy/60">
        {total} professional{total === 1 ? "" : "s"} · {county.towns.length} town
        {county.towns.length === 1 ? "" : "s"}
      </p>

      {county.towns.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {county.towns.map((town) => (
            <Link
              key={town.id}
              href={`/locations/${county.slug}/${town.slug}`}
              className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-sm font-medium text-navy transition-colors hover:border-orange hover:text-orange"
            >
              <MapPin size={13} className="text-orange" />
              {town.name}
              <span className="text-navy/40">({town._count.professionalProfiles})</span>
            </Link>
          ))}
        </div>
      )}

      {professionals.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center text-navy/60">
          No professionals are registered on WIRRA yet in {county.name}. Check back soon.
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {professionals.map((pro) => (
              <ProfessionalCard key={pro.id} pro={pro} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} basePath={`/locations/${county.slug}`} searchParams={{}} />
        </>
      )}
    </div>
  );
}
