import { Metadata } from "next";

export const metadata: Metadata = {
  title: "ROI Calculator - Free Online | CalcTools",
  description: "Calculate Return on Investment for your business or investments",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/roi-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
