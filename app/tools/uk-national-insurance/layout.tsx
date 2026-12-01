import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK National Insurance Calculator - Free Online | CalcTools",
  description: "Calculate UK National Insurance contributions, income tax, and take-home pay for 2024-25",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
