import { Metadata } from "next";

export const metadata: Metadata = {
  title: "German ETF Savings Plan Calculator - Free Online | CalcTools",
  description: "ETF Sparplanrechner — calculate investment growth with TER and Kapitalertragsteuer",
  alternates: { canonical: "https://icalctools.com/tools/german-etf-sparplan" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
