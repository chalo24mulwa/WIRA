"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, Repeat, X } from "lucide-react";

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
  switchTo,
}: {
  items: DashboardNavItem[];
  userName: string;
  roleLabel: string | undefined;
  headerIcon: ReactNode;
  /** When the account is a Customer or Professional, the other mode it can switch to. Omitted for Admin/Affiliate accounts. */
  switchTo?: "CUSTOMER" | "PROFESSIONAL";
}) {
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [switchError, setSwitchError] = useState("");
  const pathname = usePathname();

  // Close the mobile panel automatically whenever navigation completes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function handleSwitch() {
    if (!switchTo || switching) return;
    setSwitching(true);
    setSwitchError("");
    try {
      const res = await fetch("/api/account/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: switchTo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not switch account mode.");
      window.location.href = switchTo === "PROFESSIONAL" ? "/dashboard/professional" : "/dashboard/customer";
    } catch (err) {
      setSwitchError(err instanceof Error ? err.message : "Could not switch account mode.");
      setSwitching(false);
    }
  }

  const switchButton = switchTo && (
    <div className="border-t border-black/5 px-2 pt-3">
      <button
        type="button"
        onClick={handleSwitch}
        disabled={switching}
        className="flex w-full items-center gap-2 rounded-lg border border-orange/30 px-3 py-2 text-sm font-semibold text-orange hover:bg-orange/5 disabled:opacity-60"
      >
        <Repeat size={15} />
        {switching
          ? "Switching…"
          : switchTo === "PROFESSIONAL"
          ? "Switch to Worker account"
          : "Switch to Employer account"}
      </button>
      {switchError && <p className="mt-1.5 text-xs text-red-600">{switchError}</p>}
    </div>
  );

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
              {switchButton}
            </div>
          </div>
        )}
      </div>

      {/* Desktop: unchanged fixed vertical sidebar. */}
      <aside className="hidden shrink-0 lg:block lg:w-64">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
          {identity}
          {navLinks}
          {switchButton}
        </div>
      </aside>
    </>
  );
}
