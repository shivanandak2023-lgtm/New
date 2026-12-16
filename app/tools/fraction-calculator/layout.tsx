import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fraction Calculator - Free Online | CalcTools",
  description: "Add, subtract, multiply, and divide fractions with step-by-step solutions",
  alternates: { canonical: "https://icalctools.com/tools/fraction-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
