"use client";

import { useState } from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type Suggestion = {
  id: string;
  type: "PROFESSION" | "SKILL";
  name: string;
  note: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  submittedBy: { name: string; email: string };
  subcategory: { name: string; mainCategory: { name: string } } | null;
  profession: { name: string } | null;
};

export function AdminSuggestionsTable() {
  const { data, mutate, isLoading } = useSWR<{ suggestions: Suggestion[] }>(
    "/api/admin/suggestions",
    fetcher
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function review(id: string, status: "APPROVED" | "REJECTED") {
    setBusyId(id);
    setError("");
    const res = await fetch(`/api/admin/suggestions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const resData = await res.json().catch(() => ({}));
    if (!res.ok) setError(resData.error ?? "Could not review this suggestion.");
    await mutate();
    setBusyId(null);
  }

  const suggestions = data?.suggestions ?? [];
  const pending = suggestions.filter((s) => s.status === "PENDING");
  const reviewed = suggestions.filter((s) => s.status !== "PENDING");

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}

      {isLoading ? (
        <p className="text-sm text-navy/50">Loading…</p>
      ) : (
        <>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-navy/50">
              Pending ({pending.length})
            </h2>
            {pending.length === 0 ? (
              <p className="text-sm text-navy/50">No pending suggestions.</p>
            ) : (
              <div className="space-y-2">
                {pending.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm"
                  >
                    <div>
                      <p className="font-medium text-navy">
                        {s.name}{" "}
                        <span className="rounded-full bg-navy/5 px-2 py-0.5 text-[10px] font-semibold text-navy/60">
                          {s.type}
                        </span>
                      </p>
                      <p className="text-xs text-navy/50">
                        {s.type === "PROFESSION"
                          ? `Under ${s.subcategory?.mainCategory.name} → ${s.subcategory?.name}`
                          : `Skill for ${s.profession?.name}`}
                        {" · "}
                        by {s.submittedBy.name}
                      </p>
                      {s.note && <p className="mt-1 text-xs text-navy/60">&ldquo;{s.note}&rdquo;</p>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => review(s.id, "APPROVED")}
                        disabled={busyId === s.id}
                        className="rounded-lg wira-gradient-cta px-3 py-1.5 text-xs font-semibold text-navy disabled:opacity-60"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => review(s.id, "REJECTED")}
                        disabled={busyId === s.id}
                        className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy/5 disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {reviewed.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-navy/50">
                Reviewed ({reviewed.length})
              </h2>
              <div className="space-y-2">
                {reviewed.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm"
                  >
                    <p className="text-sm text-navy/70">
                      {s.name} <span className="text-navy/40">({s.type})</span>
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        s.status === "APPROVED" ? "bg-green-100 text-green-700" : "bg-navy/10 text-navy/50"
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
