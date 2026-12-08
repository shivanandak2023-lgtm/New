import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Heart Rate Zone Calculator - Free Online | CalcTools",
  description: "Calculate your heart rate training zones for fat burn, cardio, and performance. Free target heart rate calculator with Karvonen and standard methods.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/heart-rate-zone-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
