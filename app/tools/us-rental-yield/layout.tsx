import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rental Yield Calculator - Free Online | CalcTools",
  description: "Calculate gross yield, net yield, cap rate, and cash-on-cash return for rental properties",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
