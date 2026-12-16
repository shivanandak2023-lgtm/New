import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Social Security Calculator - Free Online | CalcTools",
  description: "Estimate your Social Security retirement benefits",
  alternates: { canonical: "https://icalctools.com/tools/social-security-calculator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
