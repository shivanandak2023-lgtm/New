import { Metadata } from "next";

export const metadata: Metadata = {
  title: "UUID/GUID Generator - Free Online | CalcTools",
  description: "Generate cryptographically random UUID v4 identifiers in multiple formats",
  alternates: { canonical: "https://icalctools.com/tools/uuid-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
