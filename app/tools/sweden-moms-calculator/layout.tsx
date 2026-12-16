import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sweden Moms Calculator - Free Online | CalcTools",
  description: "Calculate Swedish Moms/VAT at 25%, 12%, 6%, or 0% with bilingual support",
  alternates: { canonical: "https://icalctools.com/tools/sweden-moms-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
