import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Savings Calculator - Free Online | CalcTools",
  description: "Calculate UK savings with compound interest, tax on interest, and Personal Savings Allowance. Free savings interest calculator.",
  alternates: { canonical: "https://icalctools.com/tools/uk-savings-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
