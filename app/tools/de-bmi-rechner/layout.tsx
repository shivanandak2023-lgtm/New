import { Metadata } from "next";

export const metadata: Metadata = {
  title: "BMI Rechner — Body Mass Index berechnen | CalcTools",
  description: "Kostenloser BMI Rechner — berechnen Sie Ihren Body Mass Index mit WHO Kategorien, Idealgewicht und visueller Anzeige.",
  alternates: { canonical: "https://icalctools.com/tools/de-bmi-rechner" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
