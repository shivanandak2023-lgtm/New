import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Volume Calculator - Free Online | CalcTools",
  description: "Calculate volume of cube, cylinder, sphere, cone, and more shapes",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/volume-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
