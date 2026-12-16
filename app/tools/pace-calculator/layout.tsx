import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pace Calculator - Running Pace & Race Time Calculator | CalcTools",
  description: "Free running pace calculator. Calculate pace in min/km or min/mile, predict race times for 5K, 10K, half marathon, and marathon using the Riegel formula.",
  alternates: { canonical: "https://icalctools.com/tools/pace-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
