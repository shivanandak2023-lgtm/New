import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Standard Deviation Calculator - Free Online | CalcTools",
  description: "Calculate mean, median, mode, variance, and standard deviation from data",
  alternates: { canonical: "https://icalctools.com/tools/standard-deviation-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
