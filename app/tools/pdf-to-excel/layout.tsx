import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to CSV - Free Online | CalcTools",
  description: "Extract tabular data from PDF files and download as CSV",
  alternates: { canonical: "https://icalctools.com/tools/pdf-to-excel" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
