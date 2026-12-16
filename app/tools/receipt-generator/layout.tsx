import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Receipt Generator - Free Online | CalcTools",
  description: "Create realistic thermal-style receipts with itemized billing and tax",
  alternates: { canonical: "https://icalctools.com/tools/receipt-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
