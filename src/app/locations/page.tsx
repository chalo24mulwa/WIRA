import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getCounties } from "@/lib/directory";

export const metadata: Metadata = {
  title: "Browse by Location",
  description:
    "Find verified professionals by Kenyan county and town on WIRRA — browse every county, no account needed.",
  alternates: { canonical: "/locations" },
};

export const revalidate = 3600;

export default async function LocationsIndexPage() {
  const counties = await getCounties();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-navy sm:text-3xl">Browse by Location</h1>
      <p className="mt-1 text-navy/60">
        {counties.length} counties across Kenya. Tap a county to see towns and professionals.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {counties.map((county) => (
          <Link
            key={county.id}
            href={`/locations/${county.slug}`}
            className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium text-navy transition-colors hover:border-orange hover:text-orange"
          >
            <MapPin size={15} className="shrink-0 text-orange" />
            <span className="truncate">{county.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
