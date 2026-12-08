import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Macro Calculator - Free Macronutrient Calculator | CalcTools",
  description: "Calculate your daily protein, carbs, and fat targets based on your fitness goals. Free macro calculator with TDEE, diet presets, meal prep splits, and food examples.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/macro-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
