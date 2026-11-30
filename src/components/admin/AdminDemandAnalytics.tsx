"use client";

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type TopSearch = { query: string; count: number; avgResultCount: number };
type ZeroSearch = { query: string; count: number };
type ProfessionDemand = { id: string; name: string; slug: string; professionalCount: number };
type CategoryDemand = { id: string; name: string; slug: string; professionalCount: number };

type AnalyticsData = {
  topSearches: TopSearch[];
  zeroResultSearches: ZeroSearch[];
  topProfessions: ProfessionDemand[];
  zeroProviderProfessions: ProfessionDemand[];
  zeroProviderCount: number;
  totalProfessions: number;
  categoryDemand: CategoryDemand[];
};

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-navy">{title}</h2>
      {subtitle && <p className="mb-3 text-xs text-navy/50">{subtitle}</p>}
      {!subtitle && <div className="mb-1" />}
      {children}
    </div>
  );
}

export function AdminDemandAnalytics() {
  const { data, isLoading } = useSWR<AnalyticsData>("/api/admin/analytics", fetcher);

  if (isLoading || !data) return <p className="text-sm text-navy/50">Loading…</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-navy">{data.totalProfessions}</p>
          <p className="text-sm text-navy/60">Total professions in directory</p>
        </div>
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-navy">{data.zeroProviderCount}</p>
          <p className="text-sm text-navy/60">Professions with no providers yet</p>
        </div>
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-navy">{data.topSearches.length}</p>
          <p className="text-sm text-navy/60">Distinct search terms logged</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Popular Searches" subtitle="Most-typed search terms, all time">
          {data.topSearches.length === 0 ? (
            <p className="text-sm text-navy/50">No searches logged yet.</p>
          ) : (
            <ul className="space-y-1.5">
              {data.topSearches.map((s) => (
                <li key={s.query} className="flex items-center justify-between text-sm">
                  <span className="text-navy/80">&ldquo;{s.query}&rdquo;</span>
                  <span className="text-navy/40">
                    {s.count}x · avg {s.avgResultCount.toFixed(1)} results
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Searches With No Results" subtitle="Unmet demand signals — worth reviewing for new professions/skills">
          {data.zeroResultSearches.length === 0 ? (
            <p className="text-sm text-navy/50">No zero-result searches logged yet.</p>
          ) : (
            <ul className="space-y-1.5">
              {data.zeroResultSearches.map((s) => (
                <li key={s.query} className="flex items-center justify-between text-sm">
                  <span className="text-navy/80">&ldquo;{s.query}&rdquo;</span>
                  <span className="text-navy/40">{s.count}x</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Highest-Demand Professions" subtitle="By number of registered professionals">
          {data.topProfessions.every((p) => p.professionalCount === 0) ? (
            <p className="text-sm text-navy/50">No professionals registered yet.</p>
          ) : (
            <ul className="space-y-1.5">
              {data.topProfessions.map((p) => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <span className="text-navy/80">{p.name}</span>
                  <span className="font-medium text-navy">{p.professionalCount}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Professions With No Providers"
          subtitle={`${data.zeroProviderCount} of ${data.totalProfessions} professions — showing up to 20`}
        >
          {data.zeroProviderProfessions.length === 0 ? (
            <p className="text-sm text-navy/50">Every profession has at least one provider.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {data.zeroProviderProfessions.map((p) => (
                <span key={p.id} className="rounded-full bg-navy/5 px-2.5 py-1 text-xs text-navy/60">
                  {p.name}
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Main Categories by Demand" subtitle="Total registered professionals per main category">
        {data.categoryDemand.every((c) => c.professionalCount === 0) ? (
          <p className="text-sm text-navy/50">No professionals registered yet.</p>
        ) : (
          <div className="space-y-1.5">
            {data.categoryDemand.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span className="text-navy/80">{c.name}</span>
                <span className="font-medium text-navy">{c.professionalCount}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
