import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mortgage Calculator - Free Online | CalcTools",
  description: "Calculate monthly mortgage payments, total interest, and amortization",
  alternates: { canonical: "https://icalctools.com/tools/mortgage-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
