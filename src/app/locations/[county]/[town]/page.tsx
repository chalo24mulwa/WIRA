import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, MapPin } from "lucide-react";
import { getTownBySlug } from "@/lib/directory";
import { searchProfessionalsPaginated } from "@/lib/search-professionals";
import { ProfessionalCard } from "@/components/ProfessionalCard";
import { Pagination } from "@/components/Pagination";
import { StructuredData, breadcrumbList } from "@/components/StructuredData";
import { SITE_URL } from "@/lib/constants";

export async function generateMetadata({
  params,
}: PageProps<"/locations/[county]/[town]">): Promise<Metadata> {
  const { county, town } = await params;
  const result = await getTownBySlug(county, town);
  if (!result) return {};
  return {
    title: `Professionals in ${result.town.name}`,
    description: `Find verified professionals and casual workers in ${result.town.name}, ${result.county.name} on WIRRA.`,
    alternates: { canonical: `/locations/${result.county.slug}/${result.town.slug}` },
  };
}

export const revalidate = 300;

export default async function TownPage({
  params,
  searchParams,
}: PageProps<"/locations/[county]/[town]">) {
  const { county: countySlug, town: townSlug } = await params;
  const result = await getTownBySlug(countySlug, townSlug);
  if (!result) notFound();
  const { county, town } = result;

  const sp = await searchParams;
  const pageParam = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const page = pageParam ? parseInt(pageParam, 10) : 1;

  const { results: professionals, total, totalPages } = await searchProfessionalsPaginated({
    townId: town.id,
    page,
  });

  const structuredData = breadcrumbList([
    { name: "Browse by Location", url: `${SITE_URL}/locations` },
    { name: county.name, url: `${SITE_URL}/locations/${county.slug}` },
    { name: town.name, url: `${SITE_URL}/locations/${county.slug}/${town.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <StructuredData data={structuredData} />
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-navy/50">
        <Link href="/locations" className="hover:text-orange">
          Browse by Location
        </Link>
        <ChevronRight size={14} />
        <Link href={`/locations/${county.slug}`} className="hover:text-orange">
          {county.name}
        </Link>
        <ChevronRight size={14} />
        <span className="text-navy">{town.name}</span>
      </nav>

      <h1 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">{town.name}</h1>
      <p className="mt-1 text-navy/60">
        {total} professional{total === 1 ? "" : "s"} in {town.name}, {county.name}
      </p>

      {town.neighbourhoods.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {town.neighbourhoods.map((n) => (
            <span
              key={n.id}
              className="flex items-center gap-1 rounded-full bg-navy/5 px-3 py-1 text-xs font-medium text-navy/60"
            >
              <MapPin size={11} className="text-orange" />
              {n.name}
            </span>
          ))}
        </div>
      )}

      {professionals.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center text-navy/60">
          No professionals are registered on WIRRA yet in {town.name}. Try browsing all of{" "}
          {county.name} county instead.
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {professionals.map((pro) => (
              <ProfessionalCard key={pro.id} pro={pro} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            basePath={`/locations/${county.slug}/${town.slug}`}
            searchParams={{}}
          />
        </>
      )}
    </div>
  );
}
