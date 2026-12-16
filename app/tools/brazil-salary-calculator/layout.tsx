import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Brazil CLT Salary Calculator - Calculadora Salário Líquido | CalcTools",
  description: "Calculate your Brazilian CLT net salary after INSS and IRRF deductions. Free Brazil salary calculator with 13th salary and FGTS.",
  alternates: { canonical: "https://icalctools.com/tools/brazil-salary-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
