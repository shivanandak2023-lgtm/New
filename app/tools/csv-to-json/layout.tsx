import { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSV to JSON - Free Online | CalcTools",
  description: "Convert CSV to JSON and JSON to CSV with header row support",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/csv-to-json" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
