import { AdminSuggestionsTable } from "@/components/admin/AdminSuggestionsTable";

export default function AdminSuggestionsPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-navy">Profession & Skill Suggestions</h1>
      <p className="mb-6 text-sm text-navy/60">
        Review new professions and skills professionals have suggested during registration.
      </p>
      <AdminSuggestionsTable />
    </div>
  );
}
