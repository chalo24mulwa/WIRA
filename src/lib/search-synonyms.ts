// Seed data for the admin-editable Swahili/Sheng search-synonym table.
// Each phrase expands a search into the listed profession slugs (and,
// optionally, whole main categories). Admins extend this list later via the
// admin UI — this is deliberately just the 5 examples from the product spec.

export interface SearchSynonymSeed {
  phrase: string;
  professionSlugs?: string[];
  mainCategoryCodes?: string[];
}

export const SEARCH_SYNONYM_SEEDS: SearchSynonymSeed[] = [
  {
    phrase: "fundi wa maji",
    professionSlugs: ["residential-plumbers", "commercial-plumbers", "plumbing"],
  },
  {
    phrase: "wiring fundi",
    professionSlugs: ["domestic-electricians", "industrial-electricians", "electrical"],
  },
  {
    phrase: "house girl",
    professionSlugs: ["housekeepers-and-domestic-workers", "nannies-and-babysitters"],
  },
  {
    phrase: "mjengo",
    professionSlugs: ["general-construction-labourers", "general-labourers"],
    mainCategoryCodes: ["A"],
  },
  {
    phrase: "car fundi",
    professionSlugs: ["motor-vehicle-mechanics", "mechanics"],
  },
];
