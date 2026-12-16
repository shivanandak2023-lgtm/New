import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UK Car Tax (VED) Calculator - Free Online | CalcTools",
  description: "Calculate UK Vehicle Excise Duty (VED) based on CO2 emissions and fuel type",
  alternates: { canonical: "https://icalctools.com/tools/uk-car-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
