import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Auto Loan Calculator - Free Online | CalcTools",
  description: "Calculate monthly car payment, total interest, and loan cost",
  alternates: { canonical: "https://icalctools.com/tools/auto-loan-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
