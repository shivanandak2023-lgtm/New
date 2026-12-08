import { Metadata } from "next";

export const metadata: Metadata = {
  title: "MD5 & SHA Hash Generator - Free Online | CalcTools",
  description: "Generate MD5, SHA-1, SHA-256, and SHA-512 hashes from text or files",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/md5-hash-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
