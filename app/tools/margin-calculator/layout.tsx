import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Margin Calculator - Free Online | CalcTools",
  description: "Calculate profit margin, markup percentage, revenue, and cost",
  alternates: { canonical: "https://icalctools.com/tools/margin-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
