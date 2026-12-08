import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK ISA Calculator - Free Online | CalcTools",
  description: "Calculate ISA growth tax-free. Compare Cash ISA, Stocks & Shares ISA, and Lifetime ISA with government bonus projections.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-isa-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
