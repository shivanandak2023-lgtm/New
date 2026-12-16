import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Norway MVA Calculator - Free Online | CalcTools",
  description: "Calculate Norwegian MVA/VAT at 25%, 15%, 12%, or 0% with bilingual support",
  alternates: { canonical: "https://icalctools.com/tools/norway-mva-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
