import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Silver Price Calculator - Free Online | CalcTools",
  description: "Calculate silver value by weight and purity with coin silver reference",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/silver-price-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
