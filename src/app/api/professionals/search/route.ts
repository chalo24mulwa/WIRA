import { NextResponse } from "next/server";
import { searchProfessionalsPaginated } from "@/lib/search-professionals";
import type { AvailabilityType } from "@prisma/client";

/**
 * Paginated, filterable professional search. Deliberately a separate route
 * from GET /api/professionals (which calls the older non-paginated
 * searchProfessionals()) so that existing route's response shape never
 * changes for its existing callers. Mirrors the filters the web /search and
 * /locations/** pages already pass to searchProfessionalsPaginated().
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");
  const ids = searchParams.get("ids");
  const minRating = searchParams.get("minRating");
  const minExperienceYears = searchParams.get("minExperienceYears");
  const maxDistanceKm = searchParams.get("maxDistanceKm");
  const page = searchParams.get("page");
  const pageSize = searchParams.get("pageSize");

  const result = await searchProfessionalsPaginated({
    categoryId: searchParams.get("categoryId") ?? undefined,
    specializationId: searchParams.get("specializationId") ?? undefined,
    county: searchParams.get("county") ?? undefined,
    countyId: searchParams.get("countyId") ?? undefined,
    constituencyId: searchParams.get("constituencyId") ?? undefined,
    townId: searchParams.get("townId") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    lat: lat ? parseFloat(lat) : undefined,
    lng: lng ? parseFloat(lng) : undefined,
    ids: ids ? ids.split(",").filter(Boolean) : undefined,
    verified: searchParams.get("verified") === "true" ? true : undefined,
    minRating: minRating ? parseFloat(minRating) : undefined,
    minExperienceYears: minExperienceYears ? parseInt(minExperienceYears, 10) : undefined,
    availabilityType: (searchParams.get("availabilityType") as AvailabilityType | null) ?? undefined,
    maxDistanceKm: maxDistanceKm ? parseFloat(maxDistanceKm) : undefined,
    page: page ? parseInt(page, 10) : undefined,
    pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
  });

  return NextResponse.json({
    professionals: result.results,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
  });
}
