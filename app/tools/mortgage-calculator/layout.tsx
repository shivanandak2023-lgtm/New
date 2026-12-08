import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mortgage Calculator - Free Online | CalcTools",
  description: "Calculate monthly mortgage payments, total interest, and amortization",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/mortgage-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
