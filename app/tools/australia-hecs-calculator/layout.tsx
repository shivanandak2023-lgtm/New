import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HECS-HELP Calculator - Free Online | CalcTools",
  description: "Calculate HECS-HELP student loan repayments based on Australian income thresholds",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/australia-hecs-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
