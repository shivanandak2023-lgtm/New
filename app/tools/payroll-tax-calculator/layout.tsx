import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payroll Tax Calculator - Free Online | CalcTools",
  description: "Calculate employer payroll taxes — FICA, Social Security, Medicare",
  alternates: { canonical: "https://icalctools.com/tools/payroll-tax-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
