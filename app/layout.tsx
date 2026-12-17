import type { Metadata } from "next";
import { Caveat, Funnel_Display, Funnel_Sans, Geist_Mono } from "next/font/google";
import { NavVisibilityProvider } from "@/components/layout/nav-visibility";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/seo";
import { CANONICAL_URL } from "@/lib/site-url";
import "./globals.css";

const display = Funnel_Display({
  weight: ["400", "500"],
  variable: "--font-display-src",
  subsets: ["latin"],
});
const sans = Funnel_Sans({ variable: "--font-sans-src", subsets: ["latin"] });
// Handwriting and code fonts only show in small notes and code, so they load
// when used instead of competing with the page's main fonts on first paint.
const hand = Caveat({ variable: "--font-hand-src", subsets: ["latin"], preload: false });
const mono = Geist_Mono({ variable: "--font-mono-src", subsets: ["latin"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_URL),
  applicationName: SITE_NAME,
  description: SITE_DESCRIPTION,
  authors: [{ name: "Destine Jonathan", url: CANONICAL_URL }],
  creator: "Destine Jonathan",
  keywords: [
    "Destine",
    "Destine Jonathan",
    "full stack developer",
    "full stack developer Nigeria",
    "Next.js developer",
    "automation engineer",
    "n8n",
  ],
  alternates: { types: { "application/rss+xml": "/blog/rss.xml" } },
  title: {
    default: SITE_TITLE,
    template: "%s — Destine Jonathan",
  },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_NG" },
  twitter: { card: "summary_large_image", creator: "@destine0_" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${hand.variable} ${mono.variable} antialiased`}
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-pill focus:px-4 focus:py-2 focus:text-pill-ink"
        >
          Skip to content
        </a>
        <NavVisibilityProvider>{children}</NavVisibilityProvider>
      </body>
    </html>
  );
}
