import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Energy Bill Calculator - Free Online | CalcTools",
  description: "Calculate your UK energy bill with electricity and gas costs at current price cap rates",
  alternates: { canonical: "https://icalctools.com/tools/uk-energy-bill" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
