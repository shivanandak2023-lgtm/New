import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shoe Size Converter - Free Online | CalcTools",
  description: "Convert shoe sizes between US, UK, EU, and CM systems",
  alternates: { canonical: "https://icalctools.com/tools/shoe-size-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
