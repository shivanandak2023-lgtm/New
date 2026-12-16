import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stair Calculator - Free Online | CalcTools",
  description: "Calculate stair risers, treads, stringer length, and angle with code compliance",
  alternates: { canonical: "https://icalctools.com/tools/stair-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
