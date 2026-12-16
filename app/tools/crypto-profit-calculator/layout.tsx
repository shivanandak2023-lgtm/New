import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crypto Profit Calculator - Free Online | CalcTools",
  description: "Calculate crypto profit/loss and ROI with future value scenarios",
  alternates: { canonical: "https://icalctools.com/tools/crypto-profit-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
