import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pregnancy Weight Gain Calculator - Free Online | CalcTools",
  description: "Track healthy pregnancy weight gain by week with IOM guidelines. Calculate recommended weight gain based on your pre-pregnancy BMI.",
  alternates: { canonical: "https://icalctools.com/tools/pregnancy-weight-gain-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
