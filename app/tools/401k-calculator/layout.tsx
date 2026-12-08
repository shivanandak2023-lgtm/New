import { Metadata } from "next";

export const metadata: Metadata = {
  title: "401k Calculator - Free Online | CalcTools",
  description: "Calculate your 401k retirement savings with employer match",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/401k-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
