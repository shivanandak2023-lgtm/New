import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Anagram Solver - Free Online | CalcTools",
  description: "Find all anagrams of any word from a dictionary of 5000+ words",
  alternates: { canonical: "https://icalctools.com/tools/anagram-solver" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
