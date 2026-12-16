import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tic Tac Toe - Play Free Online | CalcTools",
  description: "Play Tic Tac Toe online for free. Play against unbeatable AI or with a friend. No download needed.",
  alternates: { canonical: "https://icalctools.com/tools/tic-tac-toe" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
