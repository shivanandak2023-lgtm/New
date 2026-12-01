import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Car Lease Calculator - Free Online | CalcTools",
  description: "Calculate monthly car lease payments, total cost, and compare lease vs buy",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
