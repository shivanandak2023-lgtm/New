import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Schema Markup Generator - Free Online | CalcTools",
  description: "Generate structured data JSON-LD for Article, FAQ, Product, and more",
  alternates: { canonical: "https://icalctools.com/tools/schema-markup-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
