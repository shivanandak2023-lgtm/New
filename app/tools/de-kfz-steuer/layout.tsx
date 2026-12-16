import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kfz-Steuer Rechner 2026 — Kraftfahrzeugsteuer berechnen | CalcTools",
  description: "Berechnen Sie Ihre Kfz-Steuer für Benzin, Diesel und Elektrofahrzeuge. Kostenloser Kfz-Steuer Rechner mit CO2-Komponente.",
  alternates: { canonical: "https://icalctools.com/tools/de-kfz-steuer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
