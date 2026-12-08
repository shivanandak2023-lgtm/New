import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scientific Calculator - Free Online | CalcTools",
  description:
    "Free online scientific calculator with trigonometry, logarithms, exponents, and more. No download needed.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
