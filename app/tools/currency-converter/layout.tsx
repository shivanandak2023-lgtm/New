import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Currency Converter - Free Online | CalcTools",
  description: "Convert between 15+ world currencies with live approximate rates",
  alternates: { canonical: "https://icalctools.com/tools/currency-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
