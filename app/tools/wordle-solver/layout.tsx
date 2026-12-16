import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wordle Solver - Free Online | CalcTools",
  description: "Solve Wordle puzzles — enter clues and find possible words",
  alternates: { canonical: "https://icalctools.com/tools/wordle-solver" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
