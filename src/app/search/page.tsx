import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { searchProfessionalsPaginated } from "@/lib/search-professionals";
import { ProfessionalCard } from "@/components/ProfessionalCard";
import { SearchFilters } from "@/components/SearchFilters";
import { Pagination } from "@/components/Pagination";
import { parseAvailabilityType } from "@/lib/availability";

export const metadata: Metadata = {
  title: "Find Professionals",
  description: "Search verified professionals near you in Kenya.",
  alternates: { canonical: "/search" },
  // Filtered query-string results aren't worth indexing individually; the
  // structured /services and /locations trees are the canonical crawl paths.
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const params = await searchParams;
  const get = (key: string) => {
    const v = params[key];
    return Array.isArray(v) ? v[0] : v;
  };

  const categoryId = get("categoryId");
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

  const [categories, { results: professionals, total, totalPages }] = await Promise.all([
    prisma.serviceCategory.findMany({
      orderBy: { name: "asc" },
      include: { specializations: { orderBy: { name: "asc" } } },
    }),
    searchProfessionalsPaginated({
      categoryId,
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
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-navy sm:text-3xl">Find a Professional</h1>
      <p className="mt-1 text-navy/60">
        {total} professional{total === 1 ? "" : "s"} found
      </p>

      <div className="mt-6">
        <SearchFilters
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            specializations: c.specializations,
          }))}
          initial={{
            categoryId,
            county,
            q,
            specializationId,
            verified,
            minRating,
            minExperienceYears,
            availabilityType,
          }}
        />
      </div>

      {professionals.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center text-navy/60">
          No professionals match your search yet. Try a different category or location.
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
            basePath="/search"
            searchParams={{
              categoryId,
              county,
              specializationId,
              q,
              verified,
              minRating,
              minExperienceYears,
              availabilityType,
            }}
          />
        </>
      )}
    </div>
  );
}
