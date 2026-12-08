import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German ETF Savings Plan Calculator - Free Online | CalcTools",
  description: "ETF Sparplanrechner — calculate investment growth with TER and Kapitalertragsteuer",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/german-etf-sparplan" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
