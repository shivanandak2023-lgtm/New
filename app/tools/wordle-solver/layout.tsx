import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wordle Solver - Free Online | CalcTools",
  description: "Solve Wordle puzzles — enter clues and find possible words",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/wordle-solver" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
