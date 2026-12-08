import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sales Tax Calculator - Free Online | CalcTools",
  description: "Calculate sales tax for any US state — find total price with tax",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/sales-tax-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
