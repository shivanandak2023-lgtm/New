import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blood Alcohol Calculator (BAC) - Free Online | CalcTools",
  description: "Calculate your blood alcohol content based on drinks, weight, and time",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
