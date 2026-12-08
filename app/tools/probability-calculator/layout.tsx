import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Probability Calculator - Free Online | CalcTools",
  description: "Calculate probability with combinations, permutations, binomial, and coin flip modes",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/probability-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
