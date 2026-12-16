import { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSV to JSON - Free Online | CalcTools",
  description: "Convert CSV to JSON and JSON to CSV with header row support",
  alternates: { canonical: "https://icalctools.com/tools/csv-to-json" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
