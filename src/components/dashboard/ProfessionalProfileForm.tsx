"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LocateFixed, Lightbulb, Trash2 } from "lucide-react";
import { KENYAN_COUNTIES } from "@/lib/constants";
import { FileUploader } from "@/components/FileUploader";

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

type Profile = {
  id: string;
  bio: string | null;
  county: string;
  town: string | null;
  latitude: number | null;
  longitude: number | null;
  serviceRadiusKm: number;
  isOnline: boolean;
  experienceYears: number | null;
  availabilityType: string | null;
  categories: { category: { id: string; name: string } }[];
  specializations: { specialization: { id: string; name: string; categoryId: string } }[];
  credentials: { id: string; title: string; fileUrl: string }[];
  portfolioPhotos: { id: string; url: string; caption: string | null }[];
  serviceAreas: { id: string; countyId: string; townId: string | null }[];
};

function findAncestors(mainCategories: MainCategory[], categoryIds: string[]) {
  const mainIds = new Set<string>();
  const subIds = new Set<string>();
  for (const main of mainCategories) {
    for (const sub of main.subcategories) {
      if (sub.professions.some((p) => categoryIds.includes(p.id))) {
        mainIds.add(main.id);
        subIds.add(sub.id);
      }
    }
  }
  return { mainIds, subIds };
}

export function ProfessionalProfileForm({
  mainCategories,
  counties,
  profile,
}: {
  mainCategories: MainCategory[];
  counties: County[];
  profile: Profile;
}) {
  const router = useRouter();
  const [bio, setBio] = useState(profile.bio ?? "");
  const [county, setCounty] = useState(profile.county);
  const [town, setTown] = useState(profile.town ?? "");
  const [latitude, setLatitude] = useState<number | null>(profile.latitude);
  const [longitude, setLongitude] = useState<number | null>(profile.longitude);
  const [serviceRadiusKm, setServiceRadiusKm] = useState(profile.serviceRadiusKm);
  const [experienceYears, setExperienceYears] = useState(
    profile.experienceYears != null ? String(profile.experienceYears) : ""
  );
  const [availabilityType, setAvailabilityType] = useState(profile.availabilityType ?? "");
  const [categoryIds, setCategoryIds] = useState<string[]>(
    profile.categories.map((c) => c.category.id)
  );
  const [specializationIds, setSpecializationIds] = useState<string[]>(
    profile.specializations.map((s) => s.specialization.id)
  );
  const initialAncestors = useMemo(
    () => findAncestors(mainCategories, categoryIds),
    [mainCategories, categoryIds]
  );
  const [selectedMainIds, setSelectedMainIds] = useState<Set<string>>(initialAncestors.mainIds);
  const [selectedSubIds, setSelectedSubIds] = useState<Set<string>>(initialAncestors.subIds);
  const [serviceAreas, setServiceAreas] = useState(
    profile.serviceAreas.map((a) => ({ countyId: a.countyId, townId: a.townId ?? "" }))
  );
  const [areaCountyId, setAreaCountyId] = useState("");
  const [areaTownId, setAreaTownId] = useState("");
  const [isOnline, setIsOnline] = useState(profile.isOnline);
  const [credentials, setCredentials] = useState(profile.credentials);
  const [photos, setPhotos] = useState(profile.portfolioPhotos.map((p) => p.url));
  const [credentialTitle, setCredentialTitle] = useState("");
  const [credentialFile, setCredentialFile] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);

  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestType, setSuggestType] = useState<"PROFESSION" | "SKILL">("SKILL");
  const [suggestSubcategoryId, setSuggestSubcategoryId] = useState("");
  const [suggestProfessionId, setSuggestProfessionId] = useState("");
  const [suggestName, setSuggestName] = useState("");
  const [suggestNote, setSuggestNote] = useState("");
  const [suggesting, setSuggesting] = useState(false);
  const [suggestMessage, setSuggestMessage] = useState("");

  const allProfessions = useMemo(
    () =>
      mainCategories.flatMap((main) =>
        main.subcategories.flatMap((sub) =>
          sub.professions.map((p) => ({ ...p, subName: sub.name, mainName: main.name }))
        )
      ),
    [mainCategories]
  );
  const allSubcategories = useMemo(
    () =>
      mainCategories.flatMap((main) =>
        main.subcategories.map((sub) => ({ id: sub.id, name: sub.name, mainName: main.name }))
      ),
    [mainCategories]
  );

  const visibleSubcategories = useMemo(
    () =>
      mainCategories
        .filter((m) => selectedMainIds.has(m.id))
        .flatMap((m) => m.subcategories),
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
    if (serviceAreas.some((a) => a.countyId === areaCountyId && a.townId === (areaTownId || ""))) return;
    setServiceAreas((prev) => [...prev, { countyId: areaCountyId, townId: areaTownId }]);
    setAreaCountyId("");
    setAreaTownId("");
  }

  function removeServiceArea(index: number) {
    setServiceAreas((prev) => prev.filter((_, i) => i !== index));
  }

  function handleLocate() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function toggleOnline() {
    const next = !isOnline;
    setIsOnline(next);
    await fetch("/api/professionals/me/online", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOnline: next }),
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (categoryIds.length === 0) {
      setError("Select at least one profession.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/professionals/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio,
          county,
          town,
          latitude: latitude ?? undefined,
          longitude: longitude ?? undefined,
          serviceRadiusKm,
          categoryIds,
          specializationIds,
          experienceYears: experienceYears ? Number(experienceYears) : undefined,
          availabilityType: availabilityType || undefined,
          serviceAreas: serviceAreas.map((a) => ({ countyId: a.countyId, townId: a.townId || undefined })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save profile.");
      setMessage("Profile saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  async function submitSuggestion(e: React.FormEvent) {
    e.preventDefault();
    setSuggestMessage("");
    setSuggesting(true);
    try {
      const res = await fetch("/api/professions/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: suggestType,
          name: suggestName,
          subcategoryId: suggestType === "PROFESSION" ? suggestSubcategoryId : undefined,
          professionId: suggestType === "SKILL" ? suggestProfessionId : undefined,
          note: suggestNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not submit suggestion.");
      setSuggestMessage("Thanks — your suggestion has been sent for admin review.");
      setSuggestName("");
      setSuggestNote("");
    } catch (err) {
      setSuggestMessage(err instanceof Error ? err.message : "Could not submit suggestion.");
    } finally {
      setSuggesting(false);
    }
  }

  async function addCredential() {
    if (!credentialTitle || credentialFile.length === 0) return;
    const res = await fetch("/api/professionals/me/credentials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: credentialTitle, fileUrl: credentialFile[0] }),
    });
    const data = await res.json();
    if (res.ok) {
      setCredentials((prev) => [data.credential, ...prev]);
      setCredentialTitle("");
      setCredentialFile([]);
    }
  }

  async function removeCredential(id: string) {
    setCredentials((prev) => prev.filter((c) => c.id !== id));
    await fetch(`/api/professionals/me/credentials/${id}`, { method: "DELETE" });
  }

  async function syncPhotos(next: string[]) {
    const added = next.filter((u) => !photos.includes(u));
    const removed = photos.filter((u) => !next.includes(u));
    setPhotos(next);
    for (const url of added) {
      await fetch("/api/professionals/me/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
    }
    for (const url of removed) {
      const photo = profile.portfolioPhotos.find((p) => p.url === url);
      if (photo) await fetch(`/api/professionals/me/photos/${photo.id}`, { method: "DELETE" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
        <div>
          <h2 className="font-semibold text-navy">Availability</h2>
          <p className="text-sm text-navy/60">
            Go online to start receiving nearby service requests.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleOnline}
          className={`relative h-8 w-14 rounded-full transition-colors ${
            isOnline ? "bg-green-500" : "bg-navy/20"
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${
              isOnline ? "translate-x-7" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium text-navy">About / Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
            placeholder="Tell customers about your experience and expertise…"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">County</label>
            <select
              value={county}
              onChange={(e) => setCounty(e.target.value)}
              className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-orange"
            >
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
              placeholder="e.g. Westlands"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          <label className="mb-1 block text-sm font-medium text-navy">
            Service radius: {serviceRadiusKm} km
          </label>
          <input
            type="range"
            min={1}
            max={100}
            value={serviceRadiusKm}
            onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
            className="w-full accent-orange"
          />
        </div>

        <div>
          <button
            type="button"
            onClick={handleLocate}
            disabled={locating}
            className="flex items-center gap-2 rounded-xl border border-navy/15 px-4 py-2 text-sm font-semibold text-navy hover:bg-navy/5 disabled:opacity-60"
          >
            <LocateFixed size={16} />
            {locating
              ? "Locating…"
              : latitude
              ? "Location set — update my location"
              : "Set my GPS location"}
          </button>
        </div>

        <div className="space-y-4 rounded-xl border border-black/5 bg-navy/[0.02] p-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-navy">
              1. Main category{" "}
              <span className="font-normal text-navy/50">— select one or more</span>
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
              <label className="mb-2 block text-sm font-medium text-navy">4. Skills & specializations</label>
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

          <button
            type="button"
            onClick={() => setShowSuggestion((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-semibold text-orange hover:underline"
          >
            <Lightbulb size={14} />
            Can&apos;t find your profession or skill? Suggest it
          </button>

          {showSuggestion && (
            <div className="space-y-3 rounded-lg border border-orange/20 bg-orange/[0.04] p-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSuggestType("SKILL")}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    suggestType === "SKILL" ? "border-orange bg-orange/10 text-orange" : "border-black/10 text-navy/60"
                  }`}
                >
                  New skill
                </button>
                <button
                  type="button"
                  onClick={() => setSuggestType("PROFESSION")}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    suggestType === "PROFESSION" ? "border-orange bg-orange/10 text-orange" : "border-black/10 text-navy/60"
                  }`}
                >
                  New profession
                </button>
              </div>

              {suggestType === "SKILL" ? (
                <select
                  required
                  value={suggestProfessionId}
                  onChange={(e) => setSuggestProfessionId(e.target.value)}
                  className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
                >
                  <option value="">Select the profession this skill belongs under…</option>
                  {allProfessions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.mainName} / {p.subName} / {p.name}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  required
                  value={suggestSubcategoryId}
                  onChange={(e) => setSuggestSubcategoryId(e.target.value)}
                  className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
                >
                  <option value="">Select the subcategory this profession belongs under…</option>
                  {allSubcategories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.mainName} / {s.name}
                    </option>
                  ))}
                </select>
              )}

              <input
                required
                value={suggestName}
                onChange={(e) => setSuggestName(e.target.value)}
                className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
                placeholder={suggestType === "SKILL" ? "e.g. Borehole pump servicing" : "e.g. Solar water heater installer"}
              />
              <textarea
                value={suggestNote}
                onChange={(e) => setSuggestNote(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
                placeholder="Optional note for the admin reviewing this"
              />
              <button
                type="button"
                onClick={submitSuggestion}
                disabled={suggesting || !suggestName}
                className="rounded-lg border border-navy/15 px-4 py-2 text-sm font-semibold text-navy hover:bg-navy/5 disabled:opacity-60"
              >
                {suggesting ? "Submitting…" : "Submit for review"}
              </button>
              {suggestMessage && <p className="text-xs text-navy/70">{suggestMessage}</p>}
            </div>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-navy">
            Additional areas you serve{" "}
            <span className="font-normal text-navy/50">— beyond your main county/town</span>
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
        {message && <p className="text-sm text-green-600">{message}</p>}

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl wira-gradient-cta px-6 py-2.5 text-sm font-semibold text-navy shadow-sm hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save profile"}
        </button>
      </form>

      <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-navy">Qualifications & Certificates</h2>
        <p className="text-sm text-navy/60">
          Upload documents that help customers trust your expertise.
        </p>

        <div className="mt-4 space-y-2">
          {credentials.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-lg border border-black/10 px-3 py-2 text-sm"
            >
              <a href={c.fileUrl} target="_blank" rel="noreferrer" className="font-medium text-navy hover:underline">
                {c.title}
              </a>
              <button
                type="button"
                onClick={() => removeCredential(c.id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[180px]">
            <label className="mb-1 block text-xs font-medium text-navy/70">Title</label>
            <input
              value={credentialTitle}
              onChange={(e) => setCredentialTitle(e.target.value)}
              className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
              placeholder="e.g. NITA Certificate"
            />
          </div>
          <FileUploader
            urls={credentialFile}
            onChange={setCredentialFile}
            max={1}
            accept="image/*,application/pdf"
            label="Upload"
          />
          <button
            type="button"
            onClick={addCredential}
            disabled={!credentialTitle || credentialFile.length === 0}
            className="rounded-lg border border-navy/15 px-4 py-2 text-sm font-semibold text-navy hover:bg-navy/5 disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-navy">Portfolio Photos</h2>
        <p className="mb-3 text-sm text-navy/60">Show off examples of your past work.</p>
        <FileUploader urls={photos} onChange={syncPhotos} max={12} />
      </div>
    </div>
  );
}
