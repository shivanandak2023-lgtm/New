import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Down Payment Calculator - Free Online | CalcTools",
  description: "Calculate home down payment amount and monthly mortgage impact",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
