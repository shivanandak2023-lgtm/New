import { Metadata } from "next";

export const metadata: Metadata = {
  title: "EMI Calculator - Free Online | CalcTools",
  description: "Calculate monthly EMI for home loan, car loan, or personal loan",
  alternates: { canonical: "https://icalctools.com/tools/emi-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
