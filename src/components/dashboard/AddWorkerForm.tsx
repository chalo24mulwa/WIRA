"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { KENYAN_COUNTIES } from "@/lib/constants";

type Skill = { id: string; name: string };
type Profession = { id: string; name: string; specializations: Skill[] };
type Subcategory = { id: string; name: string; professions: Profession[] };
type MainCategory = { id: string; name: string; subcategories: Subcategory[] };

type Town = { id: string; name: string };
type County = { id: string; name: string; towns: Town[] };

const AVAILABILITY_OPTIONS = [
  { value: "", label: "Not specified" },
  { value: "CASUAL", label: "Casual" },
  { value: "HOURLY", label: "Hourly" },
  { value: "DAILY", label: "Daily" },
  { value: "PER_JOB", label: "Per job" },
  { value: "CONTRACT", label: "Contract" },
];

export function AddWorkerForm({
  mainCategories,
  counties,
}: {
  mainCategories: MainCategory[];
  counties: County[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [county, setCounty] = useState("");
  const [town, setTown] = useState("");
  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [availabilityType, setAvailabilityType] = useState("");

  const [selectedMainIds, setSelectedMainIds] = useState<Set<string>>(new Set());
  const [selectedSubIds, setSelectedSubIds] = useState<Set<string>>(new Set());
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [specializationIds, setSpecializationIds] = useState<string[]>([]);

  const [serviceAreas, setServiceAreas] = useState<{ countyId: string; townId: string }[]>([]);
  const [areaCountyId, setAreaCountyId] = useState("");
  const [areaTownId, setAreaTownId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const allProfessions = useMemo(
    () => mainCategories.flatMap((main) => main.subcategories.flatMap((sub) => sub.professions)),
    [mainCategories]
  );
  const visibleSubcategories = useMemo(
    () => mainCategories.filter((m) => selectedMainIds.has(m.id)).flatMap((m) => m.subcategories),
    [mainCategories, selectedMainIds]
  );
  const visibleProfessions = useMemo(
    () =>
      mainCategories
        .flatMap((m) => m.subcategories)
        .filter((s) => selectedSubIds.has(s.id))
        .flatMap((s) => s.professions),
    [mainCategories, selectedSubIds]
  );
  const availableSpecializations = useMemo(
    () => allProfessions.filter((p) => categoryIds.includes(p.id)).flatMap((p) => p.specializations),
    [allProfessions, categoryIds]
  );
  const areaTowns = useMemo(
    () => counties.find((c) => c.id === areaCountyId)?.towns ?? [],
    [counties, areaCountyId]
  );

  function toggleSet(set: Set<string>, setter: (s: Set<string>) => void, id: string) {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setter(next);
  }

  function toggleCategory(id: string) {
    setCategoryIds((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  }

  function toggleSpecialization(id: string) {
    setSpecializationIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  }

  function addServiceArea() {
    if (!areaCountyId) return;
    if (serviceAreas.some((a) => a.countyId === areaCountyId && a.townId === areaTownId)) return;
    setServiceAreas((prev) => [...prev, { countyId: areaCountyId, townId: areaTownId }]);
    setAreaCountyId("");
    setAreaTownId("");
  }

  function removeServiceArea(index: number) {
    setServiceAreas((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (categoryIds.length === 0) {
      setError("Select at least one profession.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/agency/workers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          county,
          town,
          bio,
          categoryIds,
          specializationIds,
          experienceYears: experienceYears ? Number(experienceYears) : undefined,
          availabilityType: availabilityType || undefined,
          serviceAreas: serviceAreas.map((a) => ({ countyId: a.countyId, townId: a.townId || undefined })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not register worker.");
      router.push("/dashboard/professional/workers");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not register worker.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-5 rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
      <div>
        <label className="mb-1 block text-sm font-medium text-navy">Worker&apos;s full name</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-navy">Email</label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-navy">Phone number</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
          placeholder="07xx xxx xxx"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-navy">County</label>
          <select
            required
            value={county}
            onChange={(e) => setCounty(e.target.value)}
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
          >
            <option value="">Select county</option>
            {KENYAN_COUNTIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Town / Area</label>
          <input
            value={town}
            onChange={(e) => setTown(e.target.value)}
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Years of experience</label>
          <input
            type="number"
            min={0}
            max={80}
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
            placeholder="e.g. 5"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Availability</label>
          <select
            value={availabilityType}
            onChange={(e) => setAvailabilityType(e.target.value)}
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
          >
            {AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-navy">Bio</label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
        />
      </div>

      <div className="space-y-4 rounded-xl border border-black/5 bg-navy/[0.02] p-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-navy">
            1. Main category <span className="font-normal text-navy/50">— select one or more</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {mainCategories.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => toggleSet(selectedMainIds, setSelectedMainIds, m.id)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  selectedMainIds.has(m.id)
                    ? "border-orange bg-orange/10 text-orange"
                    : "border-black/10 text-navy/70 hover:border-navy/30"
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        {visibleSubcategories.length > 0 && (
          <div>
            <label className="mb-2 block text-sm font-medium text-navy">2. Subcategory</label>
            <div className="flex flex-wrap gap-2">
              {visibleSubcategories.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => toggleSet(selectedSubIds, setSelectedSubIds, s.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    selectedSubIds.has(s.id)
                      ? "border-orange bg-orange/10 text-orange"
                      : "border-black/10 text-navy/70 hover:border-navy/30"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {visibleProfessions.length > 0 && (
          <div>
            <label className="mb-2 block text-sm font-medium text-navy">
              3. Profession <span className="font-normal text-navy/50">— this is what customers see</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {visibleProfessions.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => toggleCategory(p.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    categoryIds.includes(p.id)
                      ? "border-orange bg-orange/10 text-orange"
                      : "border-black/10 text-navy/70 hover:border-navy/30"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {availableSpecializations.length > 0 && (
          <div>
            <label className="mb-2 block text-sm font-medium text-navy">4. Skills &amp; specializations</label>
            <div className="flex flex-wrap gap-2">
              {availableSpecializations.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => toggleSpecialization(s.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    specializationIds.includes(s.id)
                      ? "border-orange bg-orange/10 text-orange"
                      : "border-black/10 text-navy/70 hover:border-navy/30"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-navy">
          Additional areas this worker serves{" "}
          <span className="font-normal text-navy/50">— beyond their main county/town</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {serviceAreas.map((area, index) => {
            const countyName = counties.find((c) => c.id === area.countyId)?.name ?? "";
            const townName = counties
              .find((c) => c.id === area.countyId)
              ?.towns.find((t) => t.id === area.townId)?.name;
            return (
              <span
                key={`${area.countyId}-${area.townId}`}
                className="flex items-center gap-1.5 rounded-full border border-black/10 bg-navy/[0.03] px-3 py-1.5 text-sm text-navy/70"
              >
                {townName ? `${townName}, ${countyName}` : countyName}
                <button type="button" onClick={() => removeServiceArea(index)} className="text-navy/40 hover:text-red-600">
                  <Trash2 size={12} />
                </button>
              </span>
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <select
            value={areaCountyId}
            onChange={(e) => {
              setAreaCountyId(e.target.value);
              setAreaTownId("");
            }}
            className="rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
          >
            <option value="">Select county…</option>
            {counties.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={areaTownId}
            onChange={(e) => setAreaTownId(e.target.value)}
            disabled={!areaCountyId}
            className="rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange disabled:opacity-50"
          >
            <option value="">Any town (whole county)</option>
            {areaTowns.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addServiceArea}
            disabled={!areaCountyId}
            className="rounded-lg border border-navy/15 px-3 py-2 text-xs font-semibold text-navy hover:bg-navy/5 disabled:opacity-50"
          >
            Add area
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-xl wira-gradient-cta px-6 py-2.5 text-sm font-semibold text-navy shadow-sm hover:opacity-90 disabled:opacity-60"
      >
        {submitting ? "Registering…" : "Register worker"}
      </button>
    </form>
  );
}
