import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paycheck Calculator - Free Online | CalcTools",
  description: "Calculate your take-home pay after federal and state taxes",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/paycheck-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
