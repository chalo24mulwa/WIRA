import Link from "next/link";
import { MapPin } from "lucide-react";

type Town = { id: string; name: string; slug: string };
type County = { id: string; name: string; slug: string; towns: Town[] };

export function BrowseByLocation({ counties }: { counties: County[] }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2.5">
      {counties.map((county) => (
        <div key={county.id} className="flex flex-wrap items-center gap-1.5">
          <Link
            href={`/locations/${county.slug}`}
            className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-orange hover:text-orange"
          >
            <MapPin size={15} className="text-orange" />
            {county.name}
          </Link>
          {county.towns.map((town) => (
            <Link
              key={town.id}
              href={`/locations/${county.slug}/${town.slug}`}
              className="rounded-full border border-black/5 bg-navy/[0.03] px-3 py-1.5 text-xs font-medium text-navy/60 transition-colors hover:border-orange hover:text-orange"
            >
              {town.name}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
