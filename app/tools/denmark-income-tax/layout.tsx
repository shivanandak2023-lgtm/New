import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Denmark Income Tax Calculator - Free Online | CalcTools",
  description: "Calculate Danish income tax with AM-bidrag 8%, bundskat 12.09%, topskat, and municipal tax",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/denmark-income-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
