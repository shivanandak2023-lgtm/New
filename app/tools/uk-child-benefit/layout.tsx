import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Child Benefit Calculator 2024/25 - Free Online | CalcTools",
  description: "Calculate UK Child Benefit and High Income Charge for 2024/25",
  alternates: { canonical: "https://icalctools.com/tools/uk-child-benefit" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
