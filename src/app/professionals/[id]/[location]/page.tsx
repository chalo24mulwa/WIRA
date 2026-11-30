// NOTE: Next.js requires every dynamic segment at a given path depth to use
// the same parameter name as its siblings. `/professionals/[id]` already
// exists (the professional-profile-by-cuid page), so this route reuses the
// `id` segment name even though here it actually holds a *profession slug*
// (e.g. "/professionals/residential-plumbers/nairobi"). The two never
// collide: this page only matches when there is a second path segment.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getProfessionBySlugOnly, getTownBySlugOnly } from "@/lib/directory";
import { searchProfessionals } from "@/lib/search-professionals";
import { ProfessionalCard } from "@/components/ProfessionalCard";

async function resolveLocation(locationSlug: string) {
  const county = await prisma.county.findUnique({ where: { slug: locationSlug } });
  if (county) return { kind: "county" as const, county, town: null };

  const town = await getTownBySlugOnly(locationSlug);
  if (town) return { kind: "town" as const, county: town.county, town };

  return null;
}

export async function generateMetadata({
  params,
}: PageProps<"/professionals/[id]/[location]">): Promise<Metadata> {
  const { id: professionSlug, location: locationSlug } = await params;
  const [profession, location] = await Promise.all([
    getProfessionBySlugOnly(professionSlug),
    resolveLocation(locationSlug),
  ]);
  if (!profession || !location) return {};
  const placeName = location.kind === "town" ? location.town!.name : location.county.name;
  return {
    title: `${profession.name} in ${placeName}`,
    description: `Find verified ${profession.name.toLowerCase()} in ${placeName} on WIRRA.`,
  };
}

export default async function ProfessionLocationPage({
  params,
}: PageProps<"/professionals/[id]/[location]">) {
  const { id: professionSlug, location: locationSlug } = await params;
  const [profession, location] = await Promise.all([
    getProfessionBySlugOnly(professionSlug),
    resolveLocation(locationSlug),
  ]);
  if (!profession || !location) notFound();

  const placeName = location.kind === "town" ? location.town!.name : location.county.name;
  const professionals = await searchProfessionals({
    categoryId: profession.id,
    ...(location.kind === "town" ? { townId: location.town!.id } : { countyId: location.county.id }),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-navy/50">
        {profession.subcategory && (
          <>
            <Link href="/services" className="hover:text-orange">
              Explore Services
            </Link>
            <ChevronRight size={14} />
            <Link
              href={`/services/${profession.subcategory.mainCategory.slug}/${profession.subcategory.slug}/${profession.slug}`}
              className="hover:text-orange"
            >
              {profession.name}
            </Link>
            <ChevronRight size={14} />
          </>
        )}
        <span className="text-navy">{placeName}</span>
      </nav>

      <h1 className="mt-2 text-2xl font-bold text-navy sm:text-3xl">
        {profession.name} in {placeName}
      </h1>
      <p className="mt-1 text-navy/60">
        {professionals.length} professional{professionals.length === 1 ? "" : "s"} found
      </p>

      {professionals.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center text-navy/60">
          No {profession.name.toLowerCase()} are registered on WIRRA yet in {placeName}. Check
          back soon.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {professionals.map((pro) => (
            <ProfessionalCard key={pro.id} pro={pro} />
          ))}
        </div>
      )}
    </div>
  );
}
