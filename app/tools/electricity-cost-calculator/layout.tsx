import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Electricity Cost Calculator - Free Online | CalcTools",
  description: "Calculate electricity cost for appliances based on wattage and usage",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/electricity-cost-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
