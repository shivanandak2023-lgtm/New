import { Metadata } from "next";

export const metadata: Metadata = {
  title: "France Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate French IRPP with 2024 brackets, quotient familial, and effective tax rate",
  alternates: { canonical: "https://icalctools.com/tools/france-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
