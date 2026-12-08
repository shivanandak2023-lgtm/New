import { Metadata } from "next";

export const metadata: Metadata = {
  title: "US Salary Calculator 2024 - Free Online | CalcTools",
  description: "Calculate your take-home pay after federal tax, state tax, and FICA. Free US salary and paycheck calculator with all 50 states.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/us-salary-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
