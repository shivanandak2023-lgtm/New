import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crypto Profit Calculator - Free Online | CalcTools",
  description: "Calculate crypto profit/loss and ROI with future value scenarios",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/crypto-profit-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
