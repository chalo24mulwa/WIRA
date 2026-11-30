"use client";

import { useState } from "react";
import useSWR from "swr";
import { Trash2 } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type Target = { profession: { name: string } | null };
type Synonym = { id: string; phrase: string; isActive: boolean; targets: Target[] };

export function AdminSynonymsTable() {
  const { data, mutate, isLoading } = useSWR<{ synonyms: Synonym[] }>("/api/admin/synonyms", fetcher);
  const [phrase, setPhrase] = useState("");
  const [professionNames, setProfessionNames] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const synonyms = data?.synonyms ?? [];

  async function createSynonym(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCreating(true);
    try {
      const res = await fetch("/api/admin/synonyms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phrase,
          professionNames: professionNames.split(",").map((n) => n.trim()).filter(Boolean),
        }),
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error ?? "Could not create synonym.");
      setPhrase("");
      setProfessionNames("");
      await mutate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create synonym.");
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(id: string, current: boolean) {
    setBusyId(id);
    await fetch(`/api/admin/synonyms/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !current }),
    });
    await mutate();
    setBusyId(null);
  }

  async function remove(id: string) {
    setBusyId(id);
    await fetch(`/api/admin/synonyms/${id}`, { method: "DELETE" });
    await mutate();
    setBusyId(null);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={createSynonym}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-navy/70">Search phrase</label>
          <input
            required
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            className="rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
            placeholder="e.g. fundi wa stima"
          />
        </div>
        <div className="min-w-[280px] flex-1">
          <label className="mb-1 block text-xs font-medium text-navy/70">
            Matching profession names (comma-separated, exact or close match)
          </label>
          <input
            required
            value={professionNames}
            onChange={(e) => setProfessionNames(e.target.value)}
            className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
            placeholder="Domestic Electricians, Industrial Electricians"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="rounded-lg wira-gradient-cta px-4 py-2 text-sm font-semibold text-navy shadow-sm hover:opacity-90 disabled:opacity-60"
        >
          {creating ? "Adding…" : "Add synonym"}
        </button>
        {error && <p className="w-full text-xs text-red-600">{error}</p>}
      </form>

      {isLoading ? (
        <p className="text-sm text-navy/50">Loading…</p>
      ) : synonyms.length === 0 ? (
        <p className="text-sm text-navy/50">No search synonyms yet.</p>
      ) : (
        <div className="space-y-2">
          {synonyms.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="font-medium text-navy">&ldquo;{s.phrase}&rdquo;</p>
                <p className="text-xs text-navy/50">
                  {s.targets.map((t) => t.profession?.name).filter(Boolean).join(", ")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleActive(s.id, s.isActive)}
                  disabled={busyId === s.id}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold disabled:opacity-60 ${
                    s.isActive ? "bg-green-100 text-green-700" : "bg-navy/10 text-navy/50"
                  }`}
                >
                  {s.isActive ? "Active" : "Inactive"}
                </button>
                <button
                  onClick={() => remove(s.id)}
                  disabled={busyId === s.id}
                  className="text-red-500 hover:text-red-700 disabled:opacity-60"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
