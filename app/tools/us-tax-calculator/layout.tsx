import { Metadata } from "next";

export const metadata: Metadata = {
  title: "US Tax Calculator 2024 - Free Online | CalcTools",
  description: "Calculate your US federal income tax with 2024 brackets. Free tax calculator with FICA, deductions, and take-home pay breakdown.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/us-tax-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
