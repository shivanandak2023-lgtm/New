import { Metadata } from "next";

export const metadata: Metadata = {
  title: "South Korea Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Korean income tax with 2024 brackets, local tax, and effective rate with EN/KO support",
  alternates: { canonical: "https://icalctools.com/tools/south-korea-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
