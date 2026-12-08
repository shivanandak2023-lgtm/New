import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Salary Calculator - Free Online | CalcTools",
  description: "Calculate in-hand salary from CTC with tax deductions",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/salary-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
