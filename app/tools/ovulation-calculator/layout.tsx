import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ovulation Calculator - Free Online | CalcTools",
  description: "Calculate your fertile window and ovulation date. Free ovulation calculator with cycle tracking and next period prediction.",
  alternates: { canonical: "https://icalctools.com/tools/ovulation-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
