import { Metadata } from "next";

export const metadata: Metadata = {
  title: "JPG to PDF Converter - Free Online | CalcTools",
  description: "Convert multiple JPG and PNG images to a single PDF with page size and orientation options",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
