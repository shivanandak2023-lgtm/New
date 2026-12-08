import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Annuity Calculator - Free Online | CalcTools",
  description: "Calculate annuity payments for retirement planning",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/annuity-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
