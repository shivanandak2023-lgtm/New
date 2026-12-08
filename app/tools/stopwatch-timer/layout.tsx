import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stopwatch & Timer - Free Online | CalcTools",
  description: "Free online stopwatch and countdown timer with lap tracking",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/stopwatch-timer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
