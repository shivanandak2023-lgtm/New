import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Time Calculator - Free Online | CalcTools",
  description: "Calculate time duration, add or subtract hours and minutes, and track work hours. Free online time calculator.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/time-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
