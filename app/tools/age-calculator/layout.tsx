import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Age Calculator - Free Online | CalcTools",
  description: "Calculate your exact age in years, months, days, hours, and minutes. Free online age calculator with birthday countdown.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
