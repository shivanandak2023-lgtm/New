import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Time Card Calculator - Free Online | CalcTools",
  description: "Calculate work hours and overtime from clock in/out times",
  alternates: { canonical: "https://icalctools.com/tools/time-card-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
