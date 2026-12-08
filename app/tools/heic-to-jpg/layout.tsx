import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HEIC to JPG Converter - Free Online | CalcTools",
  description: "Convert iPhone HEIC/HEIF photos to JPG or PNG format",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/heic-to-jpg" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
