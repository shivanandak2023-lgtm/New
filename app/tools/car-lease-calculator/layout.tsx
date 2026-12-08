import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Car Lease Calculator - Free Online | CalcTools",
  description: "Calculate monthly car lease payments, total cost, and compare lease vs buy",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/car-lease-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
