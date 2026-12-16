import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to Image Converter - Free Online | CalcTools",
  description: "Convert PDF pages to high-quality JPG or PNG images",
  alternates: { canonical: "https://icalctools.com/tools/pdf-to-image" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
