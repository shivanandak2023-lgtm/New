import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Random Number Generator - Free Online | CalcTools",
  description: "Generate random numbers, flip coins, roll dice, or pick random items",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/random-number-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
