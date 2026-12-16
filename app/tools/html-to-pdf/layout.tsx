import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HTML to PDF Converter - Save Webpage as PDF | CalcTools",
  description: "Convert HTML code or webpages to PDF. Paste HTML or URL, preview, and save as PDF. Free online converter with custom paper size.",
  alternates: { canonical: "https://icalctools.com/tools/html-to-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
