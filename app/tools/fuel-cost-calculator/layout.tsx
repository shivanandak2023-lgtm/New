import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fuel Cost Calculator - Free Online | CalcTools",
  description: "Calculate fuel cost for your trip based on distance and mileage",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
