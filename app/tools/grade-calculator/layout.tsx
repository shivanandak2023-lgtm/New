import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Grade Calculator - Free Online | CalcTools",
  description: "Calculate your final grade based on assignments, tests, and weights",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/grade-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
