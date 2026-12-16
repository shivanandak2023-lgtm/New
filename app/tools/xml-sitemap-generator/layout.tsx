import { Metadata } from "next";

export const metadata: Metadata = {
  title: "XML Sitemap Generator - Free Online | CalcTools",
  description: "Generate valid XML sitemaps with custom priority and change frequency",
  alternates: { canonical: "https://icalctools.com/tools/xml-sitemap-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
