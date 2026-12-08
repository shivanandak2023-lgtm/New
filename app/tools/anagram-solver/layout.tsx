import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Anagram Solver - Free Online | CalcTools",
  description: "Find all anagrams of any word from a dictionary of 5000+ words",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/anagram-solver" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
