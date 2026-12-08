import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fraction Calculator - Free Online | CalcTools",
  description: "Add, subtract, multiply, and divide fractions with step-by-step solutions",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/fraction-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
