import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Protect PDF - Add Password to PDF Free | CalcTools",
  description: "Add password protection to your PDF files for free. Encrypt PDFs with custom permissions — no upload to server, everything runs in your browser.",
  alternates: { canonical: "https://icalctools.com/tools/protect-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
