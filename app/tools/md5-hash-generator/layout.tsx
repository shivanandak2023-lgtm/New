import { Metadata } from "next";

export const metadata: Metadata = {
  title: "MD5 & SHA Hash Generator - Free Online | CalcTools",
  description: "Generate MD5, SHA-1, SHA-256, and SHA-512 hashes from text or files",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
