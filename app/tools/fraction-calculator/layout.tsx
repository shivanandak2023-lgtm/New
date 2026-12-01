import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fraction Calculator - Free Online | CalcTools",
  description: "Add, subtract, multiply, and divide fractions with step-by-step solutions",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
