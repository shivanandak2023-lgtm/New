import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Credit Card Payoff Calculator - Free Online | CalcTools",
  description: "Calculate how long to pay off credit card debt and total interest",
  alternates: { canonical: "https://icalctools.com/tools/credit-card-payoff-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
