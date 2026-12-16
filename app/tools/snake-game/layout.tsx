import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Snake Game - Play Free Online | CalcTools",
  description: "Play the classic Snake game online for free. Use arrow keys or swipe to control. No download needed.",
  alternates: { canonical: "https://icalctools.com/tools/snake-game" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
