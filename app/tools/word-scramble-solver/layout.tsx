import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word Scramble Solver - Free Online | CalcTools",
  description: "Enter scrambled letters and find all valid English words sorted by length",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/word-scramble-solver" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
