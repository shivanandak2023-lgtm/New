import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Brazil Rescisao Calculator - Calculadora Rescisao Trabalhista | CalcTools",
  description: "Calculate Brazilian employment termination pay including 13th salary, vacation, FGTS penalty, and notice period.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/brazil-rescisao-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
