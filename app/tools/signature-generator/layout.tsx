import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Signature Generator - Free Online | CalcTools",
  description: "Create digital signatures with cursive fonts or freehand drawing",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/signature-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
