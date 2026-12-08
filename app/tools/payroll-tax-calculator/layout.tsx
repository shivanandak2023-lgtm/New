import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payroll Tax Calculator - Free Online | CalcTools",
  description: "Calculate employer payroll taxes — FICA, Social Security, Medicare",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/payroll-tax-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
