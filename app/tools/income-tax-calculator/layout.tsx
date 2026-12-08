import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate income tax under old and new tax regime for India",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/income-tax-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
