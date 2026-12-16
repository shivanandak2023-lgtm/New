import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Netherlands BTW Calculator - Free Online | CalcTools",
  description: "Calculate Dutch BTW/VAT at 21%, 9%, or 0% with EN/NL bilingual support",
  alternates: { canonical: "https://icalctools.com/tools/netherlands-btw-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
