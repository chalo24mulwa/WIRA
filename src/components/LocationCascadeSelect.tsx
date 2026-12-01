"use client";

import { SearchableSelect } from "@/components/SearchableSelect";

export type CascadeTown = { id: string; name: string };
export type CascadeConstituency = { id: string; name: string; towns: CascadeTown[] };
export type CascadeCounty = { id: string; name: string; constituencies: CascadeConstituency[] };

export type LocationCascadeValue = {
  countyId?: string;
  countyName?: string;
  constituencyId?: string;
  constituencyName?: string;
  townId?: string;
  townName?: string;
};

/**
 * County -> Constituency -> Town cascading selector. Changing the county
 * resets constituency and town; changing the constituency resets town.
 * Town is optional by default — a constituency with no seeded towns yet
 * (admin-fillable) should never block choosing that constituency.
 */
export function LocationCascadeSelect({
  counties,
  value,
  onChange,
  townOptional = true,
  size = "md",
}: {
  counties: CascadeCounty[];
  value: LocationCascadeValue;
  onChange: (value: LocationCascadeValue) => void;
  townOptional?: boolean;
  size?: "sm" | "md";
}) {
  const selectedCounty = counties.find((c) => c.id === value.countyId);
  const selectedConstituency = selectedCounty?.constituencies.find((c) => c.id === value.constituencyId);

  function handleCountyChange(countyId: string) {
    const county = counties.find((c) => c.id === countyId);
    onChange({
      countyId,
      countyName: county?.name ?? "",
      constituencyId: undefined,
      constituencyName: undefined,
      townId: undefined,
      townName: undefined,
    });
  }

  function handleConstituencyChange(constituencyId: string) {
    const constituency = selectedCounty?.constituencies.find((c) => c.id === constituencyId);
    onChange({
      ...value,
      constituencyId,
      constituencyName: constituency?.name ?? "",
      townId: undefined,
      townName: undefined,
    });
  }

  function handleTownChange(townId: string) {
    const town = selectedConstituency?.towns.find((t) => t.id === townId);
    onChange({ ...value, townId, townName: town?.name ?? "" });
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-navy/70">County</label>
        <SearchableSelect
          value={value.countyId ?? ""}
          onChange={handleCountyChange}
          options={counties.map((c) => ({ id: c.id, label: c.name }))}
          placeholder="Select county…"
          size={size}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-navy/70">Constituency</label>
        <SearchableSelect
          value={value.constituencyId ?? ""}
          onChange={handleConstituencyChange}
          options={(selectedCounty?.constituencies ?? []).map((c) => ({ id: c.id, label: c.name }))}
          placeholder={selectedCounty ? "Select constituency…" : "Select a county first"}
          disabled={!selectedCounty}
          size={size}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-navy/70">
          Town {townOptional && <span className="font-normal text-navy/40">(optional)</span>}
        </label>
        <SearchableSelect
          value={value.townId ?? ""}
          onChange={handleTownChange}
          options={(selectedConstituency?.towns ?? []).map((t) => ({ id: t.id, label: t.name }))}
          placeholder={selectedConstituency ? "Any town in this constituency" : "Select a constituency first"}
          disabled={!selectedConstituency}
          size={size}
        />
      </div>
    </div>
  );
}
