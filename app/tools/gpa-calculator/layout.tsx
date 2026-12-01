import { Metadata } from "next";

export const metadata: Metadata = {
  title: "GPA Calculator - Free Online | CalcTools",
  description: "Calculate your GPA from grades and credit hours",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
