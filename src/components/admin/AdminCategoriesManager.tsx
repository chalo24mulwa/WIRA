"use client";

import { useState } from "react";
import useSWR from "swr";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type Skill = { id: string; name: string };
type Profession = {
  id: string;
  name: string;
  requiresVerification: boolean;
  specializations: Skill[];
  _count: { professionals: number };
};
type Subcategory = { id: string; name: string; professions: Profession[] };
type MainCategory = { id: string; code: string; name: string; subcategories: Subcategory[] };

export function AdminCategoriesManager() {
  const { data, mutate, isLoading } = useSWR<{ mainCategories: MainCategory[] }>(
    "/api/admin/categories",
    fetcher
  );
  const mainCategories = data?.mainCategories ?? [];

  const [openMain, setOpenMain] = useState<Set<string>>(new Set());
  const [openSub, setOpenSub] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");

  const [newMainCode, setNewMainCode] = useState("");
  const [newMainName, setNewMainName] = useState("");
  const [newSubName, setNewSubName] = useState<Record<string, string>>({});
  const [newProfessionName, setNewProfessionName] = useState<Record<string, string>>({});
  const [newSkillName, setNewSkillName] = useState<Record<string, string>>({});

  function toggle(set: Set<string>, setter: (s: Set<string>) => void, id: string) {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setter(next);
  }

  async function post(body: Record<string, unknown>) {
    setError("");
    const res = await fetch("/api/admin/categories", {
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
    const res = await fetch(`/api/admin/categories/${id}?level=${level}`, { method: "DELETE" });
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
          if (await post({ level: "main", code: newMainCode, name: newMainName })) {
            setNewMainCode("");
            setNewMainName("");
          }
        }}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-navy/70">Code</label>
          <input
            required
            maxLength={3}
            value={newMainCode}
            onChange={(e) => setNewMainCode(e.target.value.toUpperCase())}
            className="w-16 rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
            placeholder="S"
          />
        </div>
        <div className="min-w-[220px] flex-1">
          <label className="mb-1 block text-xs font-medium text-navy/70">New main category name</label>
          <input
            required
            value={newMainName}
            onChange={(e) => setNewMainName(e.target.value)}
            className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
            placeholder="e.g. Marine & Fisheries Services"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg wira-gradient-cta px-4 py-2 text-sm font-semibold text-navy shadow-sm hover:opacity-90"
        >
          Add main category
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-navy/50">Loading…</p>
      ) : (
        <div className="space-y-2">
          {mainCategories.map((main) => {
            const mainOpen = openMain.has(main.id);
            return (
              <div key={main.id} className="rounded-2xl border border-black/5 bg-white shadow-sm">
                <button
                  onClick={() => toggle(openMain, setOpenMain, main.id)}
                  className="flex w-full items-center justify-between px-5 py-3.5 text-left"
                >
                  <span className="flex items-center gap-2 font-semibold text-navy">
                    {mainOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    {main.code}. {main.name}
                  </span>
                  <span className="text-xs text-navy/40">{main.subcategories.length} subcategories</span>
                </button>

                {mainOpen && (
                  <div className="space-y-2 border-t border-black/5 px-5 py-4">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const name = newSubName[main.id] ?? "";
                        if (await post({ level: "subcategory", mainCategoryId: main.id, name })) {
                          setNewSubName((p) => ({ ...p, [main.id]: "" }));
                        }
                      }}
                      className="flex flex-wrap items-end gap-2"
                    >
                      <input
                        required
                        value={newSubName[main.id] ?? ""}
                        onChange={(e) => setNewSubName((p) => ({ ...p, [main.id]: e.target.value }))}
                        className="flex-1 rounded-lg border border-black/10 px-3 py-1.5 text-sm outline-none focus:border-orange"
                        placeholder="New subcategory name"
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-navy/15 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy/5"
                      >
                        Add subcategory
                      </button>
                    </form>

                    {main.subcategories.map((sub) => {
                      const subOpen = openSub.has(sub.id);
                      return (
                        <div key={sub.id} className="rounded-xl border border-black/5 bg-navy/[0.02]">
                          <button
                            onClick={() => toggle(openSub, setOpenSub, sub.id)}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-left"
                          >
                            <span className="flex items-center gap-2 text-sm font-medium text-navy">
                              {subOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                              {sub.name}
                            </span>
                            <span className="text-xs text-navy/40">{sub.professions.length} professions</span>
                          </button>

                          {subOpen && (
                            <div className="space-y-2 border-t border-black/5 px-4 py-3">
                              <form
                                onSubmit={async (e) => {
                                  e.preventDefault();
                                  const name = newProfessionName[sub.id] ?? "";
                                  if (await post({ level: "profession", subcategoryId: sub.id, name })) {
                                    setNewProfessionName((p) => ({ ...p, [sub.id]: "" }));
                                  }
                                }}
                                className="flex flex-wrap items-end gap-2"
                              >
                                <input
                                  required
                                  value={newProfessionName[sub.id] ?? ""}
                                  onChange={(e) =>
                                    setNewProfessionName((p) => ({ ...p, [sub.id]: e.target.value }))
                                  }
                                  className="flex-1 rounded-lg border border-black/10 px-3 py-1.5 text-sm outline-none focus:border-orange"
                                  placeholder="New profession name"
                                />
                                <button
                                  type="submit"
                                  className="rounded-lg border border-navy/15 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy/5"
                                >
                                  Add profession
                                </button>
                              </form>

                              {sub.professions.map((profession) => (
                                <div key={profession.id} className="rounded-lg border border-black/5 bg-white px-3 py-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-sm font-medium text-navy">
                                      {profession.name}
                                      {profession.requiresVerification && (
                                        <span className="ml-2 rounded-full bg-orange/10 px-2 py-0.5 text-[10px] font-semibold text-orange">
                                          Verification required
                                        </span>
                                      )}
                                    </span>
                                    <span className="flex items-center gap-2 text-xs text-navy/50">
                                      {profession._count.professionals} professional
                                      {profession._count.professionals === 1 ? "" : "s"}
                                      <button
                                        onClick={() => del(profession.id, "profession")}
                                        className="text-red-500 hover:text-red-700"
                                        title="Delete profession"
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </span>
                                  </div>
                                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                    {profession.specializations.map((skill) => (
                                      <span
                                        key={skill.id}
                                        className="flex items-center gap-1 rounded-full bg-navy/5 px-2 py-0.5 text-[11px] text-navy/70"
                                      >
                                        {skill.name}
                                        <button
                                          onClick={() => del(skill.id, "skill")}
                                          className="text-navy/30 hover:text-red-600"
                                        >
                                          <Trash2 size={10} />
                                        </button>
                                      </span>
                                    ))}
                                    <form
                                      onSubmit={async (e) => {
                                        e.preventDefault();
                                        const name = newSkillName[profession.id] ?? "";
                                        if (await post({ level: "skill", categoryId: profession.id, name })) {
                                          setNewSkillName((p) => ({ ...p, [profession.id]: "" }));
                                        }
                                      }}
                                      className="flex items-center gap-1"
                                    >
                                      <input
                                        value={newSkillName[profession.id] ?? ""}
                                        onChange={(e) =>
                                          setNewSkillName((p) => ({ ...p, [profession.id]: e.target.value }))
                                        }
                                        className="w-28 rounded-full border border-black/10 px-2 py-0.5 text-[11px] outline-none focus:border-orange"
                                        placeholder="+ skill"
                                      />
                                    </form>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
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
