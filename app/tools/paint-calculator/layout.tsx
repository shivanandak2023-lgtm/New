import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paint Calculator - Free Online | CalcTools",
  description: "Calculate gallons of paint needed for your room",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/paint-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
