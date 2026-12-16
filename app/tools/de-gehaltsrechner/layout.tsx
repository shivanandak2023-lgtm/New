import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gehaltsrechner 2026 — Netto vom Brutto berechnen | CalcTools",
  description: "Brutto Netto Rechner 2026 — berechnen Sie Ihr Nettogehalt mit Lohnsteuer, Sozialabgaben, Kirchensteuer und Solidaritaetszuschlag.",
  alternates: { canonical: "https://icalctools.com/tools/de-gehaltsrechner" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
