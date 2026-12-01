import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate income tax under old and new tax regime for India",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
