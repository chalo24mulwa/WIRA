"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: ReactNode;
};

/**
 * Dashboard sidebar navigation. Desktop (lg+) keeps the original fixed
 * vertical sidebar. Below that breakpoint the same links move into a
 * collapsible panel opened from a hamburger button in the upper-left corner,
 * instead of the cramped horizontally-scrolling tab strip this replaces.
 */
export function DashboardNav({
  items,
  userName,
  roleLabel,
  headerIcon,
}: {
  items: DashboardNavItem[];
  userName: string;
  roleLabel: string | undefined;
  headerIcon: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile panel automatically whenever navigation completes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const identity = (
    <div className="flex items-center gap-2 px-2 pb-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy/5 text-navy">
        {headerIcon}
      </span>
      <div>
        <p className="text-sm font-semibold text-navy">{userName}</p>
        <p className="text-xs text-navy/50">{roleLabel}</p>
      </div>
    </div>
  );

  const navLinks = (
    <nav className="flex flex-col gap-1 pt-2">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-navy/70 hover:bg-navy/5 hover:text-navy transition-colors"
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile: hamburger trigger + slide-in panel from the upper-left. */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open dashboard menu"
          aria-expanded={open}
          className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-navy shadow-sm"
        >
          <Menu size={18} />
          Dashboard menu
        </button>

        {open && (
          <div className="fixed inset-0 z-50 flex">
            <button
              type="button"
              aria-label="Close dashboard menu"
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <div className="relative flex h-full w-72 max-w-[85vw] flex-col bg-white p-4 shadow-xl">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-navy/40">Menu</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close dashboard menu"
                  className="rounded-lg p-1.5 text-navy/60 hover:bg-navy/5"
                >
                  <X size={18} />
                </button>
              </div>
              {identity}
              <div className="flex-1 overflow-y-auto">{navLinks}</div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop: unchanged fixed vertical sidebar. */}
      <aside className="hidden shrink-0 lg:block lg:w-64">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
          {identity}
          {navLinks}
        </div>
      </aside>
    </>
  );
}
