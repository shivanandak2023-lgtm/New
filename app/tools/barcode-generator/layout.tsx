import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Barcode Generator - Free Online | CalcTools",
  description: "Generate barcodes in Code 128, Code 39, EAN-13, EAN-8, and UPC-A formats",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
