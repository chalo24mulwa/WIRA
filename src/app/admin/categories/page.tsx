import { AdminCategoriesManager } from "@/components/admin/AdminCategoriesManager";

export default function AdminCategoriesPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-navy">Categories & Professions</h1>
      <p className="mb-6 text-sm text-navy/60">
        Manage the public service directory — main categories, subcategories, professions and
        skills — without a code deploy.
      </p>
      <AdminCategoriesManager />
    </div>
  );
}
