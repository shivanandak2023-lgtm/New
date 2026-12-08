import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fuel Cost Calculator - Free Online | CalcTools",
  description: "Calculate fuel cost for your trip based on distance and mileage",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/fuel-cost-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
