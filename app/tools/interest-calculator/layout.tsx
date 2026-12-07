import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interest Calculator - Free Online | CalcTools",
  description: "Calculate simple and compound interest with regular deposits. Free online interest calculator with growth charts and amortization tables.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
