import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Loan Calculator - Free Online | CalcTools",
  description: "Free loan calculator with amortization schedule. Calculate monthly payments, total interest, and compare loan scenarios. Works instantly in your browser.",
  alternates: { canonical: "https://icalctools.com/tools/loan-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
