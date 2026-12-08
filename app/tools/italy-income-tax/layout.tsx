import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Italy Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Italian IRPEF with 2024 brackets (23/35/43%), INPS contributions, and regional surcharges",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/italy-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
