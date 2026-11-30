"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";

type Subcategory = {
  id: string;
  slug: string;
  name: string;
  _count: { professions: number };
};

type MainCategory = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  subcategories: Subcategory[];
};

export function DirectoryExplorer({ mainCategories }: { mainCategories: MainCategory[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = mainCategories.find((c) => c.id === selectedId) ?? null;

  function toggle(id: string) {
    setSelectedId((prev) => (prev === id ? null : id));
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {mainCategories.map((c) => {
          const isSelected = c.id === selectedId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggle(c.id)}
              aria-expanded={isSelected}
              className={`group flex flex-col items-center gap-3 rounded-2xl border bg-white p-5 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-md ${
                isSelected ? "border-orange ring-1 ring-orange" : "border-black/5"
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
                  isSelected
                    ? "bg-orange/10 text-orange"
                    : "bg-navy/5 text-navy group-hover:bg-orange/10 group-hover:text-orange"
                }`}
              >
                <CategoryIcon iconName={c.icon} size={24} />
              </span>
              <span className="text-sm font-semibold text-navy">{c.name}</span>
              {c.subcategories.length > 0 && (
                <ChevronDown
                  size={14}
                  className={`-mt-1.5 text-navy/30 transition-transform ${
                    isSelected ? "rotate-180 text-orange" : ""
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-5 rounded-2xl border border-orange/20 bg-orange/[0.04] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold text-navy">{selected.name} — subcategories</h3>
            <Link
              href={`/services/${selected.slug}`}
              className="flex items-center gap-1 text-sm font-semibold text-orange hover:underline"
            >
              View all {selected.name}
              <ArrowRight size={14} />
            </Link>
          </div>

          {selected.subcategories.length === 0 ? (
            <p className="mt-3 text-sm text-navy/50">
              No subcategories listed yet for this main category.
            </p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {selected.subcategories.map((s) => (
                <Link
                  key={s.id}
                  href={`/services/${selected.slug}/${s.slug}`}
                  className="rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-sm font-medium text-navy hover:border-orange hover:text-orange transition-colors"
                >
                  {s.name}
                  <span className="ml-1.5 text-navy/40">({s._count.professions})</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
