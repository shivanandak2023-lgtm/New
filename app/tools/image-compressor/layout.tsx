import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image Compressor - Free Online | CalcTools",
  description: "Compress images online — reduce file size without losing quality",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/image-compressor" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
