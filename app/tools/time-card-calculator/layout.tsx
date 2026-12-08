import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Time Card Calculator - Free Online | CalcTools",
  description: "Calculate work hours and overtime from clock in/out times",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/time-card-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
