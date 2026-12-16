import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Citation Generator - Free Online | CalcTools",
  description: "Generate citations in APA 7th, MLA 9th, and Chicago 17th edition formats",
  alternates: { canonical: "https://icalctools.com/tools/citation-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
