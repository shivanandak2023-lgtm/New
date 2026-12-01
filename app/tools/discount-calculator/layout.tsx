import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discount Calculator - Free Online | CalcTools",
  description: "Calculate discount amount and final price after discount",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
