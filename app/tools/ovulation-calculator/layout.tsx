import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ovulation Calculator - Free Online | CalcTools",
  description: "Calculate your fertile window and ovulation date. Free ovulation calculator with cycle tracking and next period prediction.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
