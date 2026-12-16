import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Brazil Fuel Calculator — Ethanol vs Gasoline | CalcTools",
  description: "Calculate whether ethanol or gasoline is cheaper for your car using the 70% rule. Free Brazil fuel cost comparison calculator.",
  alternates: { canonical: "https://icalctools.com/tools/brazil-fuel-calculator" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
