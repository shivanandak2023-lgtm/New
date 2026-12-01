import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paint Calculator - Free Online | CalcTools",
  description: "Calculate gallons of paint needed for your room",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
