import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UCAS Tariff Points Calculator - Free Online | CalcTools",
  description: "Calculate total UCAS tariff points from A-Level, BTEC, T-Level, EPQ, and AS Level grades",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/uk-ucas-points" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
