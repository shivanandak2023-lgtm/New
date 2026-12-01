import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gold Price Calculator - Free Online | CalcTools",
  description: "Calculate gold value by weight and karat with price per gram reference",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
