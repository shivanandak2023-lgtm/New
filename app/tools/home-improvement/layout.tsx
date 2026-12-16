import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home Improvement Calculators - Free Online | CalcTools",
  description: "Free calculators for all your home projects",
  alternates: { canonical: "https://icalctools.com/tools/home-improvement" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
