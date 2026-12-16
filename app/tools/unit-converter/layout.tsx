import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Unit Converter - Free Online | CalcTools",
  description: "Convert between units — length, weight, temperature, and more",
  alternates: { canonical: "https://icalctools.com/tools/unit-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
