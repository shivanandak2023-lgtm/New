import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kindergeld Rechner 2026 — Kindergeld berechnen | CalcTools",
  description: "Berechnen Sie Ihr Kindergeld 2026: €250 pro Kind/Monat. Vergleich mit Kinderfreibetrag. Kostenloser Kindergeld Rechner.",
  alternates: { canonical: "https://icalctools.com/tools/de-kindergeld" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
