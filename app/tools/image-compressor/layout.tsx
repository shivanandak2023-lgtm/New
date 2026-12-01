import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image Compressor - Free Online | CalcTools",
  description: "Compress images online — reduce file size without losing quality",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
