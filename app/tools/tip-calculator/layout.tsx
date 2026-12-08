import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tip Calculator - Free Online | CalcTools",
  description: "Calculate tip amount and split the bill between friends",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/tip-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
