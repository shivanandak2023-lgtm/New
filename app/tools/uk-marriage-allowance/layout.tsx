import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Marriage Tax Allowance Calculator - Free Online | CalcTools",
  description: "Calculate UK Marriage Allowance — transfer £1,260 to spouse and save £252/year",
  alternates: { canonical: "https://icalctools.com/tools/uk-marriage-allowance" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
