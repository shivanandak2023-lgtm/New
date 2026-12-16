import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK Income Tax Calculator 2026/27 - Free PAYE Calculator | CalcTools",
  description: "Calculate your UK income tax, National Insurance, and take-home pay for 2026/27. Free PAYE calculator with Scottish rates and student loan deductions.",
  alternates: { canonical: "https://icalctools.com/tools/uk-income-tax-2026" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
