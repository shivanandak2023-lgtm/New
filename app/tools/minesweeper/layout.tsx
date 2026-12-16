import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Minesweeper - Play Free Online | CalcTools",
  description: "Play classic Minesweeper online for free. Beginner, Intermediate, and Expert modes. No download needed.",
  alternates: { canonical: "https://icalctools.com/tools/minesweeper" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
