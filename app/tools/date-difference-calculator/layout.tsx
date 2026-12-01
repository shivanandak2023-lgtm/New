import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Date Difference Calculator - Free Online | CalcTools",
  description: "Calculate days, months, and years between two dates",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
