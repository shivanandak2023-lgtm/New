import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Test Grade Calculator - Free Online | CalcTools",
  description: "Calculate your test score percentage and letter grade instantly",
  alternates: { canonical: "https://icalctools.com/tools/test-grade-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
