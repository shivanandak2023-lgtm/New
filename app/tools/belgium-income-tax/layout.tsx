import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Belgium Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Belgian income tax with 2024 brackets (25-50%), social security, and municipal surcharge",
  alternates: { canonical: "https://icalctools.com/tools/belgium-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
