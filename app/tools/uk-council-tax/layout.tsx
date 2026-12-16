import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Council Tax Calculator - Free Online | CalcTools",
  description: "Calculate UK council tax by band with discounts for single person, students, and disability",
  alternates: { canonical: "https://icalctools.com/tools/uk-council-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
