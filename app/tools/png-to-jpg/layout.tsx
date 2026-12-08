import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PNG to JPG Converter - Free Online | CalcTools",
  description: "Convert PNG images to JPG with adjustable quality and batch mode",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/png-to-jpg" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
