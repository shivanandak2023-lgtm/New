import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sleep Calculator - Free Online | CalcTools",
  description: "Calculate the best time to sleep and wake up based on sleep cycles. Free sleep cycle calculator for optimal rest.",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/sleep-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
