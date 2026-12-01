import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iceland Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Icelandic income tax with 2024 brackets (31.45/37.95/46.25%) and personal tax credit",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
