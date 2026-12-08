import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Square Footage Calculator - Free Online | CalcTools",
  description: "Calculate square footage of rooms, floors, and land area",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/square-footage-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
