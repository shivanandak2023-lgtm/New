import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image to Text (OCR) - Free Online | CalcTools",
  description: "Extract text from images using OCR with multi-language support",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
