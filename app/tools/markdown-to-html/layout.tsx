import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Markdown to HTML - Free Online | CalcTools",
  description: "Convert Markdown text to HTML with live preview",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
