import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tile Calculator - Free Online | CalcTools",
  description: "Calculate tiles, boxes, and cost for your floor or wall",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/tile-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
