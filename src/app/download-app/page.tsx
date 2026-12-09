import type { Metadata } from "next";
import Link from "next/link";
import { Smartphone, Monitor, ShieldAlert, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/constants";
import { StructuredData, breadcrumbList } from "@/components/StructuredData";

export const metadata: Metadata = {
  title: "Download WIRRA App — NikoWirra for Android & Windows",
  description:
    "Download the NikoWirra app — WIRRA's official Android and Windows app. Download WIRRA APK for Android or the Windows installer, and connect with trusted professionals across Kenya from your phone or desktop.",
  keywords: [
    "Download WIRRA App",
    "NikoWirra Android App",
    "WIRRA APK Download",
    "NikoWirra Windows App",
    "WIRRA app download",
  ],
  alternates: { canonical: `${SITE_URL}/download-app` },
  openGraph: {
    title: "Download the NikoWirra App",
    description:
      "Get the NikoWirra app for Android or Windows — the same WIRRA account, requests, messages and wallet, now native on your device.",
    type: "website",
    url: `${SITE_URL}/download-app`,
  },
};

function formatSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(date: Date | null) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-KE", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

export default async function DownloadAppPage() {
  const [android, windows] = await Promise.all([
    prisma.appRelease.findFirst({ where: { platform: "ANDROID", isPublished: true }, orderBy: { buildNumber: "desc" } }),
    prisma.appRelease.findFirst({ where: { platform: "WINDOWS", isPublished: true }, orderBy: { buildNumber: "desc" } }),
  ]);

  const structuredData = [
    breadcrumbList([
      { name: "WIRRA", url: SITE_URL },
      { name: "Download NikoWirra App", url: `${SITE_URL}/download-app` },
    ]),
    ...(android
      ? [
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "NikoWirra",
            operatingSystem: "Android",
            applicationCategory: "BusinessApplication",
            softwareVersion: android.version,
            fileSize: formatSize(android.fileSizeBytes),
            downloadUrl: `${SITE_URL}/api/app-releases/download/${android.id}`,
            offers: { "@type": "Offer", price: "0", priceCurrency: "KES" },
          },
        ]
      : []),
    ...(windows
      ? [
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "NikoWirra",
            operatingSystem: "Windows",
            applicationCategory: "BusinessApplication",
            softwareVersion: windows.version,
            fileSize: formatSize(windows.fileSizeBytes),
            downloadUrl: `${SITE_URL}/api/app-releases/download/${windows.id}`,
            offers: { "@type": "Offer", price: "0", priceCurrency: "KES" },
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <StructuredData data={structuredData} />
      <div className="text-center">
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">Get the NikoWirra App</h1>
        <p className="mx-auto mt-3 max-w-2xl text-navy/70">
          NikoWirra is WIRRA&apos;s official native app for Android and Windows — the same account,
          service requests, messages, bookings and wallet as wirra.co.ke, with a faster, native feel
          and push notifications for Android.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white">
              <Smartphone size={22} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-navy">NikoWirra for Android</h2>
              {android ? (
                <p className="text-xs text-navy/50">
                  v{android.version} • {formatDate(android.publishedAt)} • {formatSize(android.fileSizeBytes)}
                </p>
              ) : (
                <p className="text-xs text-navy/50">Not yet available</p>
              )}
            </div>
          </div>

          {android ? (
            <>
              <p className="mt-4 text-sm text-navy/70">
                Requires {android.minRequirement ?? "Android 8.0 or newer"}.
              </p>
              {android.releaseNotes && <p className="mt-2 text-sm text-navy/60">{android.releaseNotes}</p>}
              <a
                href={`${SITE_URL}/api/app-releases/download/${android.id}`}
                className="mt-5 flex w-full items-center justify-center rounded-lg wira-gradient-cta px-4 py-3 text-sm font-semibold text-navy shadow-sm hover:opacity-90"
              >
                Download Android APK
              </a>

              <div className="mt-5 rounded-xl bg-navy/5 p-4 text-xs text-navy/70">
                <p className="font-semibold text-navy">Install steps</p>
                <ol className="mt-1 list-decimal space-y-1 pl-4">
                  <li>Download the APK above.</li>
                  <li>Open the downloaded file. Android will warn this isn&apos;t from the Play Store.</li>
                  <li>
                    Tap <strong>Settings</strong> in that warning (or enable &quot;Install unknown apps&quot; for
                    your browser beforehand), then allow this source and tap <strong>Install</strong>.
                  </li>
                </ol>
                <p className="mt-3 flex items-start gap-1.5 font-semibold text-navy">
                  <ShieldAlert size={14} className="mt-0.5 shrink-0" /> Only download this APK from
                  wirra.co.ke — never from a link sent to you elsewhere.
                </p>
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-navy/60">Check back soon — the Android app isn&apos;t published yet.</p>
          )}
        </section>

        <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white">
              <Monitor size={22} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-navy">NikoWirra for Windows</h2>
              {windows ? (
                <p className="text-xs text-navy/50">
                  v{windows.version} • {formatDate(windows.publishedAt)} • {formatSize(windows.fileSizeBytes)}
                </p>
              ) : (
                <p className="text-xs text-navy/50">Not yet available</p>
              )}
            </div>
          </div>

          {windows ? (
            <>
              <p className="mt-4 text-sm text-navy/70">
                Requires {windows.minRequirement ?? "Windows 10 or 11, 64-bit"}.
              </p>
              {windows.releaseNotes && <p className="mt-2 text-sm text-navy/60">{windows.releaseNotes}</p>}
              <a
                href={`${SITE_URL}/api/app-releases/download/${windows.id}`}
                className="mt-5 flex w-full items-center justify-center rounded-lg wira-gradient-cta px-4 py-3 text-sm font-semibold text-navy shadow-sm hover:opacity-90"
              >
                Download Windows Installer
              </a>

              <div className="mt-5 rounded-xl bg-navy/5 p-4 text-xs text-navy/70">
                <p className="font-semibold text-navy">Install steps</p>
                <ol className="mt-1 list-decimal space-y-1 pl-4">
                  <li>Download the .msix installer above.</li>
                  <li>Double-click it. Windows SmartScreen may warn about an unrecognized publisher.</li>
                  <li>
                    Click <strong>More info → Run anyway</strong> if prompted, then <strong>Install</strong>.
                  </li>
                </ol>
                <p className="mt-3 flex items-start gap-1.5 font-semibold text-navy">
                  <ShieldCheck size={14} className="mt-0.5 shrink-0" /> This installer is digitally signed; the
                  publisher warning is expected since NikoWirra isn&apos;t in the Microsoft Store yet.
                </p>
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-navy/60">Check back soon — the Windows app isn&apos;t published yet.</p>
          )}
        </section>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-navy">Frequently asked questions</h2>
        <div className="mt-4 space-y-4 text-sm text-navy/75">
          <div>
            <p className="font-semibold text-navy">Is my account the same in the app?</p>
            <p>
              Yes — NikoWirra shares the exact same account, requests, messages, bookings and wallet
              as wirra.co.ke. Log in with the same email and password.
            </p>
          </div>
          <div>
            <p className="font-semibold text-navy">Why does my device warn me before installing?</p>
            <p>
              NikoWirra isn&apos;t listed on the Google Play Store or Microsoft Store yet, so Android and
              Windows show a standard warning for apps installed outside those stores. This is expected —
              only install it from this official download page.
            </p>
          </div>
          <div>
            <p className="font-semibold text-navy">The app won&apos;t install — what do I check?</p>
            <p>
              Make sure your device meets the minimum requirement shown above, that you have enough free
              storage, and on Android that &quot;Install unknown apps&quot; is allowed for your browser. If
              you already have an older version installed, install the new one over it — your account and
              data aren&apos;t affected either way.
            </p>
          </div>
          <div>
            <p className="font-semibold text-navy">How do I get updates?</p>
            <p>
              The app checks for new versions automatically and will let you know when one is available,
              with a link back to this page.
            </p>
          </div>
        </div>
      </section>

      <p className="mt-10 text-center text-sm text-navy/50">
        <Link href="/" className="underline hover:text-navy">
          Back to wirra.co.ke
        </Link>
      </p>
    </div>
  );
}
