import { AdminDemandAnalytics } from "@/components/admin/AdminDemandAnalytics";

export default function AdminAnalyticsPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-navy">Demand Analytics</h1>
      <p className="mb-6 text-sm text-navy/60">
        Popular searches, unmet demand, and which categories and professions have the most — or
        no — registered professionals.
      </p>
      <AdminDemandAnalytics />
    </div>
  );
}
