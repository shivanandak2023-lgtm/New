import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HSA Calculator - Free Online | CalcTools",
  description: "Estimate HSA balance at retirement with triple tax savings and growth projections",
  alternates: { canonical: "https://icalctools.com/tools/us-hsa-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
