import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF Merge - Free Online | CalcTools",
  description: "Combine multiple PDF files into one document with reordering",
  alternates: { canonical: "https://icalctools.com/tools/pdf-merge" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
