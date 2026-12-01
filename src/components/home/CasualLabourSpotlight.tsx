import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { professionLinkHref } from "@/lib/auth-gate";

type Item = {
  profession: { id: string; name: string; slug: string };
  subcategorySlug: string;
};

export function CasualLabourSpotlight({
  mainCategory,
  professions,
  isLoggedIn,
}: {
  mainCategory: { name: string; slug: string };
  professions: Item[];
  isLoggedIn: boolean;
}) {
  if (professions.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-orange/20 bg-orange/[0.05] p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange/15 text-orange">
              <Users size={24} />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-navy sm:text-3xl">{mainCategory.name}</h2>
              <p className="mt-1 text-navy/60">
                Need someone today, or looking for daily, casual or on-demand work? Start here.
              </p>
            </div>
          </div>
          <Link
            href={`/services/${mainCategory.slug}`}
            className="flex items-center gap-1 text-sm font-semibold text-orange hover:underline"
          >
            View all casual labour
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5">
          {professions.map(({ profession, subcategorySlug }) => (
            <Link
              key={profession.id}
              href={professionLinkHref(
                isLoggedIn,
                `/services/${mainCategory.slug}/${subcategorySlug}/${profession.slug}`,
                profession.name,
              )}
              className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-navy hover:border-orange hover:text-orange transition-colors"
            >
              {profession.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
