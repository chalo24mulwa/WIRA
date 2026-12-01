import Link from "next/link";
import { professionLinkHref } from "@/lib/auth-gate";

type Item = {
  profession: { id: string; name: string; slug: string; _count: { professionals: number } };
  subcategorySlug: string;
  mainCategorySlug: string;
};

export function PopularProfessions({ items, isLoggedIn }: { items: Item[]; isLoggedIn: boolean }) {
  if (items.length === 0) return null;

  return (
    <div className="mt-6 flex flex-wrap gap-2.5">
      {items.map(({ profession, subcategorySlug, mainCategorySlug }) => (
        <Link
          key={profession.id}
          href={professionLinkHref(
            isLoggedIn,
            `/services/${mainCategorySlug}/${subcategorySlug}/${profession.slug}`,
            profession.name,
          )}
          className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-navy hover:border-orange hover:text-orange transition-colors"
        >
          {profession.name}
        </Link>
      ))}
    </div>
  );
}
