import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Fuel Cost Calculator - Free Online | CalcTools",
  description: "Calculate UK fuel costs, cost per mile, fuel duty breakdown, and annual commute costs for petrol and diesel vehicles.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
