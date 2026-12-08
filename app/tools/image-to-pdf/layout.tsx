import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image to PDF - Free Online | CalcTools",
  description: "Convert multiple images to a PDF with custom page size and orientation",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/image-to-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
