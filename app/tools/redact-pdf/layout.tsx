import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Redact PDF - Black Out Sensitive Text Free | CalcTools",
  description: "Permanently redact sensitive information from PDF documents. Draw black boxes to remove text, images, or data. Free online PDF redaction tool.",
  alternates: { canonical: "https://icalctools.com/tools/redact-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
