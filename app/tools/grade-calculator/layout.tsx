import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Grade Calculator - Free Online | CalcTools",
  description: "Calculate your final grade based on assignments, tests, and weights",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
