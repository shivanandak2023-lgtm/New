import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Table to PDF - Free Online | CalcTools",
  description: "Convert tables and CSV data to styled PDF documents",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/excel-to-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
