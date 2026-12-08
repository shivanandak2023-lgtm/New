import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Calorie Calculator - Free Online | CalcTools",
  description: "Calculate your daily calorie needs with TDEE and macro breakdown. Free online calorie calculator based on the Mifflin-St Jeor equation.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/calorie-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
