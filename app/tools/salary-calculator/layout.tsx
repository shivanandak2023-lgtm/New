import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Salary Calculator - Free Online | CalcTools",
  description: "Calculate in-hand salary from CTC with tax deductions",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
