import { Metadata } from "next";

export const metadata: Metadata = {
  title: "2048 Game - Play Free Online | CalcTools",
  description: "Play the classic 2048 puzzle game online for free. Swipe to merge tiles and reach 2048. No download needed.",
  alternates: { canonical: "https://icalctools.com/tools/2048-game" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
