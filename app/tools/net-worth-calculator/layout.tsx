import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Net Worth Calculator - Free Online | CalcTools",
  description: "Calculate your total net worth — assets minus liabilities",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/net-worth-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
