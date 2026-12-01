import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HECS-HELP Calculator - Free Online | CalcTools",
  description: "Calculate HECS-HELP student loan repayments based on Australian income thresholds",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
