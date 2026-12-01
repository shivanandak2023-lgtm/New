import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Percentage Calculator - Free Online | CalcTools",
  description: "Calculate percentage, increase, decrease, and difference",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
