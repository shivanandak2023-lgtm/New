import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roofing Calculator - Free Online | CalcTools",
  description: "Calculate roof area, shingles, bundles, and cost based on dimensions and pitch",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/roof-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
