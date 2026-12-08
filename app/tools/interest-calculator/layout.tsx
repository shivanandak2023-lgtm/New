import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interest Calculator - Free Online | CalcTools",
  description: "Calculate simple and compound interest with regular deposits. Free online interest calculator with growth charts and amortization tables.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/interest-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
