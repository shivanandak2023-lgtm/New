import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roman Numeral Converter - Free Online | CalcTools",
  description: "Convert numbers to Roman numerals and Roman numerals to numbers",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/roman-numeral-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
