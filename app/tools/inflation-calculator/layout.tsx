import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inflation Calculator - Free Online | CalcTools",
  description: "Calculate the impact of inflation on purchasing power over time",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
