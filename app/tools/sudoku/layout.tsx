import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sudoku - Play Free Online | CalcTools",
  description: "Play Sudoku online for free. Easy, Medium, and Hard puzzles with hints, notes, and timer. No download needed.",
  alternates: { canonical: "https://icalctools.com/tools/sudoku" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
