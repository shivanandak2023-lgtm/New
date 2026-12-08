import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Handwriting Generator - Free Online | CalcTools",
  description: "Create handwriting-style text with Google Fonts on notebook paper backgrounds",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/handwriting-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
