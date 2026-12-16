import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Water Intake Calculator - Free Online | CalcTools",
  description: "Calculate how much water you should drink daily based on your weight, activity level, and climate. Free hydration calculator with interactive glass tracker.",
  alternates: { canonical: "https://icalctools.com/tools/water-intake-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
