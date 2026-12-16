import { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON to CSV Converter - Free Online | CalcTools",
  description: "Convert JSON arrays to CSV files with custom delimiters and header options",
  alternates: { canonical: "https://icalctools.com/tools/json-to-csv-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
