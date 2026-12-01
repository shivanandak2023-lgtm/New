import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Test Grade Calculator - Free Online | CalcTools",
  description: "Calculate your test score percentage and letter grade instantly",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
