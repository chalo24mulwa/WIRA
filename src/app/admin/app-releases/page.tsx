import { AdminAppReleasesManager } from "@/components/admin/AdminAppReleasesManager";

export default function AdminAppReleasesPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-navy">App Releases</h1>
      <p className="mb-6 text-sm text-navy/60">
        Upload and publish NikoWirra Android (.apk) and Windows (.msix) builds. The download page
        at /download-app and both apps&apos; update-check always use the latest published release
        per platform — nothing here is live until you click Publish.
      </p>
      <AdminAppReleasesManager />
    </div>
  );
}
