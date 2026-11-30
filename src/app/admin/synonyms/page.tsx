import { AdminSynonymsTable } from "@/components/admin/AdminSynonymsTable";

export default function AdminSynonymsPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-navy">Search Synonyms</h1>
      <p className="mb-6 text-sm text-navy/60">
        Teach search Swahili/Sheng terms and other alternate phrases (e.g. &ldquo;fundi wa
        maji&rdquo; → plumbers) without a deploy.
      </p>
      <AdminSynonymsTable />
    </div>
  );
}
