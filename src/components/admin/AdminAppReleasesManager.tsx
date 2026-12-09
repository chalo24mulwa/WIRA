"use client";

import { useRef, useState } from "react";
import useSWR from "swr";
import { Trash2, UploadCloud } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type AppRelease = {
  id: string;
  platform: "ANDROID" | "WINDOWS";
  version: string;
  buildNumber: number;
  releaseNotes: string | null;
  minRequirement: string | null;
  fileName: string;
  fileSizeBytes: number;
  checksumSha256: string;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  createdByAdmin: { name: string };
};

function formatSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AdminAppReleasesManager() {
  const { data, mutate, isLoading } = useSWR<{ releases: AppRelease[] }>("/api/admin/app-releases", fetcher);
  const releases = data?.releases ?? [];

  const [platform, setPlatform] = useState<"ANDROID" | "WINDOWS">("ANDROID");
  const [version, setVersion] = useState("");
  const [buildNumber, setBuildNumber] = useState("");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [minRequirement, setMinRequirement] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("platform", platform);
    formData.append("version", version);
    formData.append("buildNumber", buildNumber);
    if (releaseNotes) formData.append("releaseNotes", releaseNotes);
    if (minRequirement) formData.append("minRequirement", minRequirement);

    setUploading(true);
    try {
      const res = await fetch("/api/admin/app-releases", { method: "POST", body: formData });
      const resData = await res.json();
      if (!res.ok) {
        setError(resData.error ?? "Upload failed.");
        return;
      }
      setVersion("");
      setBuildNumber("");
      setReleaseNotes("");
      setMinRequirement("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      await mutate();
    } finally {
      setUploading(false);
    }
  }

  async function togglePublish(release: AppRelease) {
    setError("");
    const res = await fetch(`/api/admin/app-releases/${release.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !release.isPublished }),
    });
    const resData = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(resData.error ?? "Could not update release.");
      return;
    }
    await mutate();
  }

  async function del(release: AppRelease) {
    if (!confirm(`Delete ${release.platform} v${release.version} (build ${release.buildNumber})? This cannot be undone.`)) return;
    setError("");
    const res = await fetch(`/api/admin/app-releases/${release.id}`, { method: "DELETE" });
    const resData = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(resData.error ?? "Could not delete release.");
      return;
    }
    await mutate();
  }

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}

      <form
        onSubmit={handleUpload}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-navy/70">Platform</label>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as "ANDROID" | "WINDOWS")}
            className="rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
          >
            <option value="ANDROID">Android (.apk)</option>
            <option value="WINDOWS">Windows (.msix)</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-navy/70">Version</label>
          <input
            required
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            placeholder="1.2.0"
            className="w-24 rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-navy/70">Build number</label>
          <input
            required
            type="number"
            min={1}
            value={buildNumber}
            onChange={(e) => setBuildNumber(e.target.value)}
            placeholder="12"
            className="w-24 rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
          />
        </div>
        <div className="min-w-[160px]">
          <label className="mb-1 block text-xs font-medium text-navy/70">Min requirement</label>
          <input
            value={minRequirement}
            onChange={(e) => setMinRequirement(e.target.value)}
            placeholder={platform === "ANDROID" ? "Android 8.0+" : "Windows 10 64-bit"}
            className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
          />
        </div>
        <div className="min-w-[220px] flex-1">
          <label className="mb-1 block text-xs font-medium text-navy/70">Release notes</label>
          <input
            value={releaseNotes}
            onChange={(e) => setReleaseNotes(e.target.value)}
            placeholder="What changed in this release"
            className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-orange"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-navy/70">File</label>
          <input
            ref={fileInputRef}
            type="file"
            accept={platform === "ANDROID" ? ".apk" : ".msix"}
            required
            className="text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="flex items-center gap-2 rounded-lg wira-gradient-cta px-4 py-2 text-sm font-semibold text-navy shadow-sm hover:opacity-90 disabled:opacity-50"
        >
          <UploadCloud size={16} />
          {uploading ? "Uploading…" : "Upload release"}
        </button>
      </form>

      {isLoading ? (
        <p className="text-sm text-navy/50">Loading…</p>
      ) : releases.length === 0 ? (
        <p className="text-sm text-navy/50">No releases uploaded yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-black/5 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-black/5 text-left text-xs font-medium text-navy/50">
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Version</th>
                <th className="px-4 py-3">Build</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Uploaded by</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {releases.map((r) => (
                <tr key={r.id} className="border-b border-black/5 last:border-0">
                  <td className="px-4 py-3 font-medium text-navy">{r.platform}</td>
                  <td className="px-4 py-3">{r.version}</td>
                  <td className="px-4 py-3">{r.buildNumber}</td>
                  <td className="px-4 py-3">{formatSize(r.fileSizeBytes)}</td>
                  <td className="px-4 py-3 text-navy/60">{r.createdByAdmin.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        r.isPublished ? "bg-green-100 text-green-700" : "bg-black/5 text-navy/50"
                      }`}
                    >
                      {r.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => togglePublish(r)}
                        className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-navy hover:bg-navy/5"
                      >
                        {r.isPublished ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        onClick={() => del(r)}
                        className="rounded-lg border border-red-200 px-2 py-1.5 text-red-600 hover:bg-red-50"
                        aria-label="Delete release"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
