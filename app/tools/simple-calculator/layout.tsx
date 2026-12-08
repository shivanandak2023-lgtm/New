import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Simple Calculator - Free Online | CalcTools",
  description: "Free online calculator for basic math. Add, subtract, multiply, divide with memory functions and calculation history. No download needed.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/simple-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
