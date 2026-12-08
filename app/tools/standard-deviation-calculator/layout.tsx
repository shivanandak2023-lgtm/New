import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Standard Deviation Calculator - Free Online | CalcTools",
  description: "Calculate mean, median, mode, variance, and standard deviation from data",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/standard-deviation-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
