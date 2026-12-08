import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word to PDF Converter - Free Online | CalcTools",
  description: "Convert DOCX files or text to PDF documents with formatting options",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/word-to-pdf-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
