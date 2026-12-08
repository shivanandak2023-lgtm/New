import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Minimum Wage Calculator - Free Online | CalcTools",
  description: "Calculate UK minimum wage and National Living Wage earnings for 2024-25 by age group. Hourly, weekly, monthly, and annual breakdowns.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-minimum-wage" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
