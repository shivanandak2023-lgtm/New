import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Zinsrechner — Zinseszins berechnen | CalcTools",
  description: "Kostenloser Zinsrechner mit Sparplan, Zinseszins und Abgeltungssteuer. Berechnen Sie Ihr Endkapital mit jaehrlicher Uebersicht.",
  alternates: { canonical: "https://icalctools.com/tools/de-zinsrechner" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
