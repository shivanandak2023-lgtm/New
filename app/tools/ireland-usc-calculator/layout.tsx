import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ireland USC & Income Tax - Free Online | CalcTools",
  description: "Calculate Irish USC, income tax, PRSI, net pay, and effective tax rate for 2024",
  alternates: { canonical: "https://icalctools.com/tools/ireland-usc-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
