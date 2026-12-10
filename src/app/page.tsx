import Link from "next/link";
import { ArrowRight, ShieldCheck, Users, Zap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  getMainCategories,
  getPopularProfessionsSample,
  getCasualLabourSpotlight,
  getPopularCountiesWithTowns,
  getRecentlyJoinedVerifiedProfessionals,
} from "@/lib/directory";
import { HomeSearchBar } from "@/components/HomeSearchBar";
import { DirectoryExplorer } from "@/components/DirectoryExplorer";
import { HowItWorks } from "@/components/HowItWorks";
import { PopularProfessions } from "@/components/home/PopularProfessions";
import { CasualLabourSpotlight } from "@/components/home/CasualLabourSpotlight";
import { BrowseByLocation } from "@/components/home/BrowseByLocation";
import { RecentlyJoined } from "@/components/home/RecentlyJoined";

export default async function HomePage() {
  const [
    session,
    categories,
    mainCategories,
    popularProfessions,
    casualLabour,
    popularCounties,
    recentlyJoined,
  ] = await Promise.all([
    getSession(),
    prisma.serviceCategory.findMany({
      orderBy: { name: "asc" },
      include: { specializations: { orderBy: { name: "asc" } } },
    }),
    getMainCategories(),
    getPopularProfessionsSample(12),
    getCasualLabourSpotlight(8),
    getPopularCountiesWithTowns(8),
    getRecentlyJoinedVerifiedProfessionals(6),
  ]);
  const isLoggedIn = Boolean(session);

  return (
    <div>
      {/* Hero */}
      <section className="wira-gradient relative overflow-hidden text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold">
              Kenya&apos;s Professional Services Marketplace
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Find Trusted Professionals{" "}
              <span className="wira-text-gradient">Near You.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/80 sm:text-lg">
              Connect with verified plumbers, electricians, carpenters,
              mechanics, masons, painters and other skilled professionals near
              you.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {session ? (
                <Link
                  href={
                    session.role === "ADMIN"
                      ? "/admin"
                      : session.role === "PROFESSIONAL"
                      ? "/dashboard/professional"
                      : session.role === "AFFILIATE"
                      ? "/dashboard/affiliate"
                      : "/dashboard/customer"
                  }
                  className="rounded-full wira-gradient-cta px-6 py-3 text-sm font-semibold text-navy shadow-lg hover:opacity-90 transition-opacity"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="rounded-full wira-gradient-cta px-6 py-3 text-sm font-semibold text-navy shadow-lg hover:opacity-90 transition-opacity"
                  >
                    Register
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="mt-10 max-w-3xl">
            <HomeSearchBar
              categories={categories.map((c) => ({ id: c.id, name: c.name }))}
            />
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-black/5 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-orange" />
            <p className="text-sm font-medium text-navy/70">
              Verified, credentialed professionals
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Zap className="text-orange" />
            <p className="text-sm font-medium text-navy/70">
              GPS-powered nearby discovery
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Users className="text-orange" />
            <p className="text-sm font-medium text-navy/70">
              Compare quotes before you hire
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">
              Popular Service Categories
            </h2>
            <p className="mt-1 text-navy/60">
              Browse the full directory — no account needed.
            </p>
          </div>
          <Link
            href="/services"
            className="hidden items-center gap-1 text-sm font-semibold text-orange hover:underline sm:flex"
          >
            Explore All Services
            <ArrowRight size={14} />
          </Link>
        </div>
        <DirectoryExplorer mainCategories={mainCategories} />
        <Link
          href="/services"
          className="mt-6 flex items-center justify-center gap-1 text-sm font-semibold text-orange hover:underline sm:hidden"
        >
          Explore All Services
          <ArrowRight size={14} />
        </Link>
      </section>

      {/* Popular professions */}
      <section className="bg-navy/[0.03] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">Popular Professions</h2>
          <p className="mt-1 text-navy/60">
            A sample of professions across our categories — browse by profession for the full list.
          </p>
          <PopularProfessions items={popularProfessions} isLoggedIn={isLoggedIn} />
        </div>
      </section>

      {/* Casual labour spotlight */}
      {casualLabour && (
        <CasualLabourSpotlight
          mainCategory={casualLabour.mainCategory}
          professions={casualLabour.professions}
          isLoggedIn={isLoggedIn}
        />
      )}

      {/* Locations */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-navy sm:text-3xl">
          Browse Professionals By Location
        </h2>
        <p className="mt-1 text-navy/60">
          Find professionals wherever you are in Kenya — by county or town.
        </p>
        <BrowseByLocation counties={popularCounties} />
        <Link
          href="/locations"
          className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-orange hover:underline"
        >
          View all counties
          <ArrowRight size={14} />
        </Link>
      </section>

      {/* Recently joined verified professionals */}
      {recentlyJoined.length > 0 && (
        <section className="bg-navy/[0.03] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">
              Recently Joined Verified Professionals
            </h2>
            <p className="mt-1 text-navy/60">Newly verified professionals ready to work.</p>
            <RecentlyJoined professionals={recentlyJoined} />
          </div>
        </section>
      )}

      <HowItWorks />

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="wira-gradient relative overflow-hidden rounded-3xl px-8 py-14 text-center text-white">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Ready to get started with WIRRA?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">
            Whether you need a job done or you&apos;re a skilled professional
            looking for work, WIRRA connects you fast.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/register?role=CUSTOMER"
              className="rounded-full wira-gradient-cta px-6 py-3 text-sm font-semibold text-navy shadow-lg hover:opacity-90 transition-opacity"
            >
              I need a professional
            </Link>
            <Link
              href="/register?role=PROFESSIONAL"
              className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              I am a professional
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
