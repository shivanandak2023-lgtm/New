import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Car Lease Calculator - Free Online | CalcTools",
  description: "Calculate monthly car lease payments, total cost, and compare lease vs buy",
  alternates: { canonical: "https://icalctools.com/tools/car-lease-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
