import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ideal Weight Calculator - Free Online | CalcTools",
  description: "Calculate your ideal body weight using 5 scientific formulas (Devine, Robinson, Miller, Hamwi, BMI-based). Compare results by gender, height, and frame size.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/ideal-weight-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
