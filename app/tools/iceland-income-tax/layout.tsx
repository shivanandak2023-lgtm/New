import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iceland Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Icelandic income tax with 2024 brackets (31.45/37.95/46.25%) and personal tax credit",
  alternates: { canonical: "https://icalctools.com/tools/iceland-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
