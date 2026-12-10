import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GetAppButton } from "@/components/GetAppButton";
import { TawkWidget } from "@/components/TawkWidget";
import { StructuredData, organizationSchema, websiteSchema } from "@/components/StructuredData";
import { SITE_URL } from "@/lib/constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "WIRRA | Find Trusted Professionals & Fundis Near You in Kenya",
    template: "%s | WIRRA",
  },
  description:
    "WIRRA (also searched as WIRA, WIIRA or WEERA) connects you with verified plumbers, electricians, carpenters, mechanics, masons, painters and other skilled fundis and artisans near you, anywhere in Kenya. Download the NikoWirra app for Android and Windows.",
  keywords: [
    "WIRRA",
    "WIRA",
    "WIIRA",
    "WEERA",
    "NikoWirra",
    "NikoWira",
    "fundi near me",
    "artisan near me",
    "mechanic near me",
    "plumber near me",
    "electrician near me",
    "mason near me",
    "painter near me",
    "Kenya professionals",
    "home services Kenya",
    "professional services Kenya",
    "casual labour Kenya",
    "construction workers Kenya",
    "skilled workers near me",
    "find plumber Kenya",
    "find electrician Kenya",
    "artisans Kenya",
    "plumbers in Nairobi",
    "mechanics in Mombasa",
    "electricians in Kisumu",
  ],
  openGraph: {
    title: "WIRRA | Find Trusted Professionals & Fundis Near You in Kenya",
    description:
      "Connect with verified skilled professionals and fundis near you, anywhere in Kenya. Also available as the NikoWirra Android and Windows app.",
    type: "website",
    locale: "en_KE",
    siteName: "WIRRA",
    images: [{ url: "/wirra-logo.webp", width: 1774, height: 887, alt: "WIRRA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "WIRRA | Find Trusted Professionals & Fundis Near You in Kenya",
    description:
      "Connect with verified skilled professionals and fundis near you, anywhere in Kenya.",
    images: ["/wirra-logo.webp"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  // Set GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION once the site is added
  // to Google Search Console / Bing Webmaster Tools (see docs/seo-verification.md).
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <StructuredData data={[organizationSchema(SITE_URL), websiteSchema(SITE_URL)]} />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <GetAppButton />
        <TawkWidget />
      </body>
    </html>
  );
}
