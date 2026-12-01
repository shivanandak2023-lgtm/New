import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HEIC to JPG Converter - Free Online | CalcTools",
  description: "Convert iPhone HEIC/HEIF photos to JPG or PNG format",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
