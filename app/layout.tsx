import type { Metadata } from "next";
import "./globals.css";
import { SITE_NAME, SITE_URL, SITE_DESCRIPTION } from "@/lib/constants";
import Script from "next/script";
import ThemeProvider from "@/components/ThemeProvider";
import ThemeToggle from "@/components/ThemeToggle";
import GoogleAnalytics from "@/components/GoogleAnalytics";

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — Free Online Calculators & Tools`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: `${SITE_NAME} — Free Online Calculators & Tools`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Free Online Calculators & Tools`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: SITE_URL,
  },
  other: {
    "google-adsense-account": "ca-pub-4794664466072039",
  },
  verification: {
    google: "y57G6nLBo9ZChVHs-RlsLKvB_bssXH2tzuazZ5fs7Lw",
  },
};

const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "";
const showAdsense = adsenseId && !adsenseId.includes("XXXX");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        {showAdsense && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
            strategy="lazyOnload"
          />
        )}
      </head>
      <body className="min-h-full flex flex-col">
        <GoogleAnalytics />
        <ThemeProvider>
        <header className="bg-[var(--card)]/95 backdrop-blur-md border-b border-[var(--card-border)] sticky top-0 z-50">
          <nav className="max-w-6xl mx-auto px-4 h-14 sm:h-16 flex items-center justify-between">
            <a href="/" className="text-lg sm:text-xl font-bold text-[var(--primary)] flex items-center gap-2 shrink-0">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="28" height="28" rx="6" fill="#2563eb" />
                <text x="14" y="20" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" fontFamily="Inter, sans-serif">C</text>
              </svg>
              {SITE_NAME}
            </a>

            <div className="hidden md:flex items-center gap-6 text-sm font-medium">
              <a href="/" className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                Home
              </a>
              <a href="/blog" className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                Blog
              </a>
              <a href="/about" className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                About
              </a>
              <a href="/privacy-policy" className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                Privacy Policy
              </a>
              <ThemeToggle />
            </div>

            <div className="flex items-center gap-1 md:hidden">
              <ThemeToggle />
              <details className="relative">
                <summary className="list-none cursor-pointer p-2.5 rounded-lg active:bg-[var(--muted-bg)] transition-colors" style={{ WebkitTapHighlightColor: "transparent" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                </summary>
                <div className="absolute right-0 top-full mt-2 w-52 bg-[var(--card)] rounded-xl shadow-xl border border-[var(--card-border)] py-2 z-50">
                  <a href="/" className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-[var(--muted-bg)] active:bg-[var(--muted-bg)] transition-colors">
                    Home
                  </a>
                  <a href="/blog" className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-[var(--muted-bg)] active:bg-[var(--muted-bg)] transition-colors">
                    Blog
                  </a>
                  <a href="/about" className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-[var(--muted-bg)] active:bg-[var(--muted-bg)] transition-colors">
                    About
                  </a>
                  <a href="/privacy-policy" className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-[var(--muted-bg)] active:bg-[var(--muted-bg)] transition-colors">
                    Privacy Policy
                  </a>
                </div>
              </details>
            </div>
          </nav>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="bg-[var(--card)] border-t border-[var(--card-border)] mt-10 sm:mt-16">
          <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
            {/* Mobile: compact 2-column layout. Desktop: 3-column */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
              {/* Brand - full width on mobile */}
              <div className="col-span-2 sm:col-span-1 pb-4 sm:pb-0 border-b sm:border-b-0 border-[var(--card-border)]">
                <div className="flex items-center gap-2 mb-2">
                  <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                    <rect width="28" height="28" rx="6" fill="#2563eb" />
                    <text x="14" y="20" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" fontFamily="Inter, sans-serif">C</text>
                  </svg>
                  <span className="font-bold text-base">{SITE_NAME}</span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  Free online calculators and tools for finance, math, health, and more.
                </p>
              </div>
              {/* Quick Links */}
              <div>
                <h4 className="font-semibold text-xs uppercase tracking-wider mb-2 sm:mb-3 text-[var(--muted)]">Quick Links</h4>
                <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                  <li><a href="/" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors">Home</a></li>
                  <li><a href="/blog" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors">Blog</a></li>
                  <li><a href="/about" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors">About</a></li>
                  <li><a href="/privacy-policy" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors">Privacy</a></li>
                </ul>
              </div>
              {/* Popular Tools */}
              <div>
                <h4 className="font-semibold text-xs uppercase tracking-wider mb-2 sm:mb-3 text-[var(--muted)]">Popular Tools</h4>
                <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                  <li><a href="/tools/bmi-calculator" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors">BMI Calculator</a></li>
                  <li><a href="/tools/percentage-calculator" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors">Percentage Calc</a></li>
                  <li><a href="/tools/mortgage-calculator" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors">Mortgage Calc</a></li>
                  <li><a href="/tools/calorie-calculator" className="text-[var(--muted)] hover:text-[var(--primary)] transition-colors">Calorie Calc</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-[var(--card-border)] mt-6 sm:mt-8 pt-4 sm:pt-6 text-center text-xs sm:text-sm text-[var(--muted)]">
              &copy; 2026 {SITE_NAME}. All rights reserved.
            </div>
          </div>
        </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
