import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Time Calculator - Free Online | CalcTools",
  description: "Calculate time duration, add or subtract hours and minutes, and track work hours. Free online time calculator.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
