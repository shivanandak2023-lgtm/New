import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crop PDF - Trim PDF Margins Free | CalcTools",
  description: "Crop PDF pages online for free. Trim margins, resize pages, or select custom crop area. No upload to server.",
  alternates: { canonical: "https://icalctools.com/tools/crop-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
