import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Invoice Generator - Free Online | CalcTools",
  description: "Create professional invoices for free — download as PDF",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/invoice-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
