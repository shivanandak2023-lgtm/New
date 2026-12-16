import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Date Calculator - Free Online | CalcTools",
  description: "Calculate days between dates, add or subtract days, and find business days. Free online date difference calculator.",
  alternates: { canonical: "https://icalctools.com/tools/date-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
