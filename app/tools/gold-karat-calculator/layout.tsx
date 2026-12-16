import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gold Karat Calculator - Free Online | CalcTools",
  description: "Convert gold weight between karats and calculate pure gold content",
  alternates: { canonical: "https://icalctools.com/tools/gold-karat-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
