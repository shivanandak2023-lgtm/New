import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Markdown to HTML - Free Online | CalcTools",
  description: "Convert Markdown text to HTML with live preview",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/markdown-to-html" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
