import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flooring Calculator - Free Online | CalcTools",
  description: "Estimate flooring square footage, boxes, underlayment, and cost for any room",
  alternates: { canonical: "https://icalctools.com/tools/flooring-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
