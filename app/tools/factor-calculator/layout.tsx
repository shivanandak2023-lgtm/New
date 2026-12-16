import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Factor Calculator - Free Online | CalcTools",
  description: "Find all factors, prime factorization, GCD, and LCM with step-by-step solutions",
  alternates: { canonical: "https://icalctools.com/tools/factor-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
