import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compound Interest Calculator - Free Online | CalcTools",
  description: "Calculate compound interest on savings and investments over time",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
