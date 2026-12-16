import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roman Numeral Converter - Free Online | CalcTools",
  description: "Convert numbers to Roman numerals and Roman numerals to numbers",
  alternates: { canonical: "https://icalctools.com/tools/roman-numeral-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
