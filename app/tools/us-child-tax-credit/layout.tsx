import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Child Tax Credit Calculator - Free Online | CalcTools",
  description: "Calculate 2024 Child Tax Credit with phase-out rules and refundable ACTC",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/us-child-tax-credit" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
