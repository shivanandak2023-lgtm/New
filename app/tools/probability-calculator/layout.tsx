import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Probability Calculator - Free Online | CalcTools",
  description: "Calculate probability with combinations, permutations, binomial, and coin flip modes",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
