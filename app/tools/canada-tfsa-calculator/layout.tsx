import { Metadata } from "next";

export const metadata: Metadata = {
  title: "TFSA Calculator - Free Online | CalcTools",
  description: "Calculate tax-free savings growth in a Canadian TFSA with contribution room tracking",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/canada-tfsa-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
