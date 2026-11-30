import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  totalPages,
  basePath,
  searchParams,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  function hrefFor(targetPage: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value) params.set(key, value);
    }
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  return (
    <nav className="mt-8 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className="flex items-center gap-1 rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-navy hover:bg-navy/5"
        >
          <ChevronLeft size={14} />
          Previous
        </Link>
      ) : (
        <span className="flex items-center gap-1 rounded-lg border border-black/5 px-3 py-2 text-sm font-medium text-navy/30">
          <ChevronLeft size={14} />
          Previous
        </span>
      )}

      <span className="px-2 text-sm text-navy/60">
        Page {page} of {totalPages}
      </span>

      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          className="flex items-center gap-1 rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-navy hover:bg-navy/5"
        >
          Next
          <ChevronRight size={14} />
        </Link>
      ) : (
        <span className="flex items-center gap-1 rounded-lg border border-black/5 px-3 py-2 text-sm font-medium text-navy/30">
          Next
          <ChevronRight size={14} />
        </span>
      )}
    </nav>
  );
}
