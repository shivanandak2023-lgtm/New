import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prozentrechner — Prozent berechnen | CalcTools",
  description: "Kostenloser Prozentrechner — Prozentwert, Prozentsatz, prozentuale Veraenderung und MwSt berechnen.",
  alternates: { canonical: "https://icalctools.com/tools/de-prozentrechner" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
