"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Download } from "lucide-react";

/**
 * The Flutter apps are fully native (no in-app WebView ever renders
 * wirra.co.ke), so this never actually fires today — but if a future native
 * screen ever does embed a site page in a WebView, it should set its
 * WebView's user agent to include this marker so the button hides itself
 * there instead of on every narrow mobile browser.
 */
const APP_USER_AGENT_MARKER = "NikoWirraApp/";

export function GetAppButton() {
  const pathname = usePathname();
  const [insideApp, setInsideApp] = useState(false);

  useEffect(() => {
    setInsideApp(typeof navigator !== "undefined" && navigator.userAgent.includes(APP_USER_AGENT_MARKER));
  }, []);

  if (insideApp || pathname === "/download-app") return null;

  return (
    <Link
      href="/download-app"
      className="group fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition-all duration-200 hover:scale-105 hover:bg-emerald-700 hover:shadow-xl active:scale-95"
      aria-label="Get the NikoWirra app"
    >
      <Download size={18} className="transition-transform duration-200 group-hover:-translate-y-0.5" />
      <span>Get Our App</span>
    </Link>
  );
}
