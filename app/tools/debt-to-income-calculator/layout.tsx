import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Debt-to-Income Calculator - Free Online | CalcTools",
  description: "Calculate your DTI ratio for mortgage qualification",
  alternates: { canonical: "https://icalctools.com/tools/debt-to-income-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
