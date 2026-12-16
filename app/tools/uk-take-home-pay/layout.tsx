import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Take Home Pay Calculator - Free Online | CalcTools",
  description: "Calculate UK net salary after income tax, NI, pension, and student loan with Scottish tax support",
  alternates: { canonical: "https://icalctools.com/tools/uk-take-home-pay" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
