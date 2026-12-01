import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Electricity Cost Calculator - Free Online | CalcTools",
  description: "Calculate electricity cost for appliances based on wattage and usage",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
