import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scientific Calculator - Free Online | CalcTools",
  description:
    "Free online scientific calculator with trigonometry, logarithms, exponents, and more. No download needed.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/scientific-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
