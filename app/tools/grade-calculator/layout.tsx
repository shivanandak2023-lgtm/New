import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Grade Calculator - Free Online | CalcTools",
  description: "Calculate your final grade based on assignments, tests, and weights",
  alternates: { canonical: "https://icalctools.com/tools/grade-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
