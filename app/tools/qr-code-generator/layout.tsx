import { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Code Generator - Free Online | CalcTools",
  description: "Generate QR codes for URLs, text, Wi-Fi, and more",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/qr-code-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
