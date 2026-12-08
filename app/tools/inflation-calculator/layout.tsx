import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inflation Calculator - Free Online | CalcTools",
  description: "Calculate the impact of inflation on purchasing power over time",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/inflation-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
