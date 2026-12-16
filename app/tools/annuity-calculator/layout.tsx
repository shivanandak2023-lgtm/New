import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Annuity Calculator - Free Online | CalcTools",
  description: "Calculate annuity payments for retirement planning",
  alternates: { canonical: "https://icalctools.com/tools/annuity-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
