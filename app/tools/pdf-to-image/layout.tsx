import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to Image Converter - Free Online | CalcTools",
  description: "Convert PDF pages to high-quality JPG or PNG images",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
