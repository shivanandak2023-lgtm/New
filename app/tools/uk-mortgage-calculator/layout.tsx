import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK Mortgage Calculator - Free Online | CalcTools",
  description: "Free UK mortgage calculator. Calculate monthly repayments, total interest, LTV ratio, and stamp duty estimate for repayment and interest-only mortgages.",
  alternates: { canonical: "https://icalctools.com/tools/uk-mortgage-calculator" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
