import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image to PDF - Free Online | CalcTools",
  description: "Convert multiple images to a PDF with custom page size and orientation",
  alternates: { canonical: "https://icalctools.com/tools/image-to-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
