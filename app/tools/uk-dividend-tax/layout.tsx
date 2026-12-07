import { Metadata } from "next";
export const metadata: Metadata = {
  title: "UK Dividend Tax Calculator - Free Online | CalcTools",
  description: "Free UK dividend tax calculator for 2024-25. Calculate dividend tax with £1,000 allowance, income tax, NI, and optimal salary vs dividend split for directors.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
