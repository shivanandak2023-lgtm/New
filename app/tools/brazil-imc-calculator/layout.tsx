import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Brazil IMC Calculator - Calculadora IMC | CalcTools",
  description: "Calculate your Body Mass Index (IMC/BMI) with Brazilian classification. Free IMC calculator with WHO categories in Portuguese and English.",
  alternates: { canonical: "https://icalctools.com/tools/brazil-imc-calculator" },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
