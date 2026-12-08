import { Metadata } from "next";

export const metadata: Metadata = {
  title: "JPG to PNG Converter - Free Online | CalcTools",
  description: "Convert JPEG images to PNG format with transparency support",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/jpg-to-png" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
