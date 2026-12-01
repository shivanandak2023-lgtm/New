import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Swiss Salary Calculator - Free Online | CalcTools",
  description: "Calculate Swiss net salary after AHV, ALV, BVG, and cantonal/federal tax for all 26 cantons",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
