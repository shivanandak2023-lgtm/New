import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Spain Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Spanish IRPF with 2024 brackets (19-47%), social security, and 14-pay support",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/spain-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
