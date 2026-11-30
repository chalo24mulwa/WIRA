import { AdminLocationsManager } from "@/components/admin/AdminLocationsManager";

export default function AdminLocationsPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-navy">Counties & Towns</h1>
      <p className="mb-6 text-sm text-navy/60">
        Manage the Kenyan location hierarchy used across the public directory and search.
      </p>
      <AdminLocationsManager />
    </div>
  );
}
