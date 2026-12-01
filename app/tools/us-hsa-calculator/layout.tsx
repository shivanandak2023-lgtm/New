import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HSA Calculator - Free Online | CalcTools",
  description: "Estimate HSA balance at retirement with triple tax savings and growth projections",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
