import { Metadata } from "next";

export const metadata: Metadata = {
  title: "WebP to JPG Converter - Free Online | CalcTools",
  description: "Convert WebP images to JPG or PNG with quality control",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
