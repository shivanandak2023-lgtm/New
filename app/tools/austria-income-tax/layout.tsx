import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Austria Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Austrian Lohnsteuer with 2024 brackets (0-55%), social insurance, and 14-pay system",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/austria-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
