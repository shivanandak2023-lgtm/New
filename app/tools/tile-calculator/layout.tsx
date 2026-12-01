import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tile Calculator - Free Online | CalcTools",
  description: "Calculate tiles, boxes, and cost for your floor or wall",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
