import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Schema Markup Generator - Free Online | CalcTools",
  description: "Generate structured data JSON-LD for Article, FAQ, Product, and more",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/schema-markup-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
