import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PNG to JPG Converter - Free Online | CalcTools",
  description: "Convert PNG images to JPG with adjustable quality and batch mode",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
