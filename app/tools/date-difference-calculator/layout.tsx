import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Date Difference Calculator - Free Online | CalcTools",
  description: "Calculate days, months, and years between two dates",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/date-difference-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
