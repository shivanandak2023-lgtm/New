import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Investment Calculator - Free Online | CalcTools",
  description: "Calculate investment growth with compound interest and contributions",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/investment-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
