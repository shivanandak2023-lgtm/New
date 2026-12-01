import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Age Calculator - Free Online | CalcTools",
  description: "Calculate your exact age in years, months, and days",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
