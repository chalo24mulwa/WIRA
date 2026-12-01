"use client";

import { useState } from "react";
import useSWR from "swr";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type Neighbourhood = { id: string; name: string };
type Town = {
  id: string;
  name: string;
  constituencyId: string | null;
  neighbourhoods: Neighbourhood[];
  _count: { professionalProfiles: number };
};
type Constituency = { id: string; name: string; _count: { towns: number } };
type County = {
  id: string;
  name: string;
  constituencies: Constituency[];
  towns: Town[];
  _count: { professionalProfiles: number };
};

export function AdminLocationsManager() {
  const { data, mutate, isLoading } = useSWR<{ counties: County[] }>("/api/admin/locations", fetcher);
  const counties = data?.counties ?? [];

  const [openCounty, setOpenCounty] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [newCountyName, setNewCountyName] = useState("");
  const [newConstituencyName, setNewConstituencyName] = useState<Record<string, string>>({});
  const [newTownName, setNewTownName] = useState<Record<string, string>>({});
  const [newTownConstituencyId, setNewTownConstituencyId] = useState<Record<string, string>>({});

  function toggle(id: string) {
    const next = new Set(openCounty);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setOpenCounty(next);
  }

  async function post(body: Record<string, unknown>) {
    setError("");
    const res = await fetch("/api/admin/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const resData = await res.json();
    if (!res.ok) {
      setError(resData.error ?? "Something went wrong.");
      return false;
    }
    await mutate();
    return true;
  }

  async function del(id: string, level: string) {
    setError("");
    const res = await fetch(`/api/admin/locations/${id}?level=${level}`, { method: "DELETE" });
    const resData = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(resData.error ?? "Could not delete.");
      return;
    }
    await mutate();
  }

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (await post({ level: "county", name: newCountyName })) setNewCountyName("");
        }}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
      >
        <div className="min-w-[220px] flex-1">
          <label className="mb-1 block text-xs font-medium text-navy/70">New county name</label>
          <input
            required
            value={newCountyName}
            onChange={(e) => setNewCountyName(e.target.value)}
            className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
            placeholder="e.g. Nyeri"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg wira-gradient-cta px-4 py-2 text-sm font-semibold text-navy shadow-sm hover:opacity-90"
        >
          Add county
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-navy/50">Loading…</p>
      ) : (
        <div className="space-y-2">
          {counties.map((county) => {
            const open = openCounty.has(county.id);
            return (
              <div key={county.id} className="rounded-2xl border border-black/5 bg-white shadow-sm">
                <div className="flex w-full items-center justify-between px-5 py-3.5">
                  <button
                    onClick={() => toggle(county.id)}
                    className="flex flex-1 items-center gap-2 text-left font-semibold text-navy"
                  >
                    {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    {county.name}
                  </button>
                  <span className="flex items-center gap-3 text-xs text-navy/40">
                    {county.towns.length} towns · {county._count.professionalProfiles} professionals
                    <button
                      onClick={() => del(county.id, "county")}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={13} />
                    </button>
                  </span>
                </div>

                {open && (
                  <div className="space-y-4 border-t border-black/5 px-5 py-4">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-navy/40">Constituencies</p>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const name = newConstituencyName[county.id] ?? "";
                          if (await post({ level: "constituency", countyId: county.id, name })) {
                            setNewConstituencyName((p) => ({ ...p, [county.id]: "" }));
                          }
                        }}
                        className="flex flex-wrap items-end gap-2"
                      >
                        <input
                          required
                          value={newConstituencyName[county.id] ?? ""}
                          onChange={(e) => setNewConstituencyName((p) => ({ ...p, [county.id]: e.target.value }))}
                          className="flex-1 rounded-lg border border-black/10 px-3 py-1.5 text-sm outline-none focus:border-orange"
                          placeholder="New constituency name"
                        />
                        <button
                          type="submit"
                          className="rounded-lg border border-navy/15 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy/5"
                        >
                          Add constituency
                        </button>
                      </form>
                      <div className="flex flex-wrap gap-2">
                        {county.constituencies.map((constituency) => (
                          <span
                            key={constituency.id}
                            className="flex items-center gap-1.5 rounded-full border border-black/10 bg-navy/[0.02] px-3 py-1.5 text-xs text-navy/70"
                          >
                            {constituency.name}
                            <span className="text-navy/40">({constituency._count.towns} towns)</span>
                            <button
                              onClick={() => del(constituency.id, "constituency")}
                              className="text-navy/30 hover:text-red-600"
                            >
                              <Trash2 size={11} />
                            </button>
                          </span>
                        ))}
                        {county.constituencies.length === 0 && (
                          <p className="text-xs text-navy/40">No constituencies yet.</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-navy/40">Towns</p>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const name = newTownName[county.id] ?? "";
                          const constituencyId = newTownConstituencyId[county.id] || undefined;
                          if (await post({ level: "town", countyId: county.id, constituencyId, name })) {
                            setNewTownName((p) => ({ ...p, [county.id]: "" }));
                            setNewTownConstituencyId((p) => ({ ...p, [county.id]: "" }));
                          }
                        }}
                        className="flex flex-wrap items-end gap-2"
                      >
                        <input
                          required
                          value={newTownName[county.id] ?? ""}
                          onChange={(e) => setNewTownName((p) => ({ ...p, [county.id]: e.target.value }))}
                          className="flex-1 rounded-lg border border-black/10 px-3 py-1.5 text-sm outline-none focus:border-orange"
                          placeholder="New town name"
                        />
                        <select
                          value={newTownConstituencyId[county.id] ?? ""}
                          onChange={(e) =>
                            setNewTownConstituencyId((p) => ({ ...p, [county.id]: e.target.value }))
                          }
                          className="rounded-lg border border-black/10 px-3 py-1.5 text-sm outline-none focus:border-orange"
                        >
                          <option value="">No constituency (set later)</option>
                          {county.constituencies.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="rounded-lg border border-navy/15 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy/5"
                        >
                          Add town
                        </button>
                      </form>

                      <div className="flex flex-wrap gap-2">
                        {county.towns.map((town) => {
                          const constituencyName = county.constituencies.find((c) => c.id === town.constituencyId)?.name;
                          return (
                            <span
                              key={town.id}
                              className="flex items-center gap-1.5 rounded-full border border-black/10 bg-navy/[0.02] px-3 py-1.5 text-xs text-navy/70"
                            >
                              {town.name}
                              {constituencyName && <span className="text-navy/40">— {constituencyName}</span>}
                              <span className="text-navy/40">({town._count.professionalProfiles})</span>
                              <button onClick={() => del(town.id, "town")} className="text-navy/30 hover:text-red-600">
                                <Trash2 size={11} />
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
