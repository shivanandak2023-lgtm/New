import { Metadata } from "next";
export const metadata: Metadata = {
  title: "FGTS Calculator - Calculadora FGTS | CalcTools",
  description: "Calculate your FGTS balance, birthday withdrawal (saque-aniversário), and severance penalty. Free FGTS simulator with annual yield.",
  alternates: { canonical: "https://icalctools.com/tools/brazil-fgts-calculator" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
