import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Square Root Calculator - Free Online | CalcTools",
  description: "Calculate square root, cube root, and nth root of any number",
  alternates: { canonical: "https://icalctools.com/tools/square-root-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
