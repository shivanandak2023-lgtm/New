import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meme Generator - Free Online | CalcTools",
  description: "Create memes with custom text, Impact font, and downloadable PNG output",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/meme-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
