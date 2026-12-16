import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kalorienrechner — Taeglichen Kalorienbedarf berechnen | CalcTools",
  description: "Kostenloser Kalorienrechner — berechnen Sie Ihren taeglichen Kalorienbedarf, Grundumsatz (BMR) und Makronaehrstoffe.",
  alternates: { canonical: "https://icalctools.com/tools/de-kalorienrechner" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
