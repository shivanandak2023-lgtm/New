import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to Text Converter - Free Online | CalcTools",
  description: "Extract text from PDF documents and download as TXT file",
  alternates: { canonical: "https://icalctools.com/tools/pdf-to-word" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
