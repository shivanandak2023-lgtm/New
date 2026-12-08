import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Down Payment Calculator - Free Online | CalcTools",
  description: "Calculate home down payment amount and monthly mortgage impact",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/down-payment-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
