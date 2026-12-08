import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scrap Gold Calculator - Free Online | CalcTools",
  description: "Estimate scrap gold melt value and dealer payout for multiple items",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/scrap-gold-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
