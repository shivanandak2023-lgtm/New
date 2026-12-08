import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word Counter - Free Online | CalcTools",
  description: "Count words, characters, sentences, and paragraphs in text",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/word-counter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
