import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getProfessionBySlug } from "@/lib/directory";
import { searchProfessionalsPaginated } from "@/lib/search-professionals";
import { ProfessionalCard } from "@/components/ProfessionalCard";
import { SearchFilters } from "@/components/SearchFilters";
import { Pagination } from "@/components/Pagination";
import { StructuredData, breadcrumbList } from "@/components/StructuredData";
import { parseAvailabilityType } from "@/lib/availability";
import { SITE_URL } from "@/lib/constants";

export async function generateMetadata({
  params,
}: PageProps<"/services/[mainCategory]/[subcategory]/[profession]">): Promise<Metadata> {
  const { mainCategory, subcategory, profession } = await params;
  const result = await getProfessionBySlug(mainCategory, subcategory, profession);
  if (!result) return {};
  return {
    title: result.profession.name,
    description: `Find verified ${result.profession.name} near you in Kenya on WIRRA.`,
    alternates: {
      canonical: `/services/${result.mainCategory.slug}/${result.subcategory.slug}/${result.profession.slug}`,
    },
  };
}

export default async function ProfessionPage({
  params,
  searchParams,
}: PageProps<"/services/[mainCategory]/[subcategory]/[profession]">) {
  const { mainCategory: mainCategorySlug, subcategory: subcategorySlug, profession: professionSlug } =
    await params;
  const result = await getProfessionBySlug(mainCategorySlug, subcategorySlug, professionSlug);
  if (!result) notFound();
  const { mainCategory, subcategory, profession } = result;

  const sp = await searchParams;
  const get = (key: string) => {
    const v = sp[key];
    return Array.isArray(v) ? v[0] : v;
  };
  const county = get("county");
  const specializationId = get("specializationId");
  const q = get("q");
  const lat = get("lat");
  const lng = get("lng");
  const verified = get("verified");
  const minRating = get("minRating");
  const minExperienceYears = get("minExperienceYears");
  const availabilityType = get("availabilityType");
  const pageParam = get("page");
  const page = pageParam ? parseInt(pageParam, 10) : 1;

  const { results: professionals, total, totalPages } = await searchProfessionalsPaginated({
    categoryId: profession.id,
    county,
    specializationId,
    q,
    lat: lat ? parseFloat(lat) : undefined,
    lng: lng ? parseFloat(lng) : undefined,
    verified: verified === "true",
    minRating: minRating ? parseFloat(minRating) : undefined,
    minExperienceYears: minExperienceYears ? parseInt(minExperienceYears, 10) : undefined,
    availabilityType: parseAvailabilityType(availabilityType),
    page,
  });

  const basePath = `/services/${mainCategory.slug}/${subcategory.slug}/${profession.slug}`;

  const structuredData = [
    breadcrumbList([
      { name: "Explore Services", url: `${SITE_URL}/services` },
      { name: mainCategory.name, url: `${SITE_URL}/services/${mainCategory.slug}` },
      { name: subcategory.name, url: `${SITE_URL}/services/${mainCategory.slug}/${subcategory.slug}` },
      { name: profession.name, url: `${SITE_URL}${basePath}` },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: profession.name,
      description: `Find verified ${profession.name} near you in Kenya on WIRRA.`,
      areaServed: "KE",
      provider: { "@type": "Organization", name: "WIRRA", url: SITE_URL },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <StructuredData data={structuredData} />
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-navy/50">
        <Link href="/services" className="hover:text-orange">
          Explore Services
        </Link>
        <ChevronRight size={14} />
        <Link href={`/services/${mainCategory.slug}`} className="hover:text-orange">
          {mainCategory.name}
        </Link>
        <ChevronRight size={14} />
        <Link href={`/services/${mainCategory.slug}/${subcategory.slug}`} className="hover:text-orange">
          {subcategory.name}
        </Link>
        <ChevronRight size={14} />
        <span className="text-navy">{profession.name}</span>
      </nav>

      <h1 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">{profession.name}</h1>
      <p className="mt-1 text-navy/60">
        {total} professional{total === 1 ? "" : "s"} found
      </p>

      {profession.specializations.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {profession.specializations.map((skill) => (
            <span
              key={skill.id}
              className="rounded-full bg-navy/5 px-3 py-1 text-xs font-medium text-navy/70"
            >
              {skill.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-6">
        <SearchFilters
          categories={[{ id: profession.id, name: profession.name, specializations: profession.specializations }]}
          initial={{
            categoryId: profession.id,
            county,
            specializationId,
            q,
            verified,
            minRating,
            minExperienceYears,
            availabilityType,
          }}
          basePath={basePath}
        />
      </div>

      {professionals.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center text-navy/60">
          No {profession.name.toLowerCase()} are registered on WIRRA yet in this area. Check back
          soon, or try a different location.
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
            basePath={basePath}
            searchParams={{ county, specializationId, q, verified, minRating, minExperienceYears, availabilityType }}
          />
        </>
      )}
    </div>
  );
}
