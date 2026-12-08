import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paycheck Calculator by State - Free Online | CalcTools",
  description: "Calculate take-home pay after federal and state taxes",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/state-paycheck-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
