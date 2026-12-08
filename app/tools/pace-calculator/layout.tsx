import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pace Calculator - Running Pace & Race Time Calculator | CalcTools",
  description: "Free running pace calculator. Calculate pace in min/km or min/mile, predict race times for 5K, 10K, half marathon, and marathon using the Riegel formula.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/pace-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
