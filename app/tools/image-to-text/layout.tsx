import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image to Text (OCR) - Free Online | CalcTools",
  description: "Extract text from images using OCR with multi-language support",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/image-to-text" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
