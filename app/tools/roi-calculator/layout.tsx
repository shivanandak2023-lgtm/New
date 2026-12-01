import { Metadata } from "next";

export const metadata: Metadata = {
  title: "ROI Calculator - Free Online | CalcTools",
  description: "Calculate Return on Investment for your business or investments",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
