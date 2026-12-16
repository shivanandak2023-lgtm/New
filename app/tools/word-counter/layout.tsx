import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word Counter - Free Online | CalcTools",
  description: "Count words, characters, sentences, and paragraphs in text",
  alternates: { canonical: "https://icalctools.com/tools/word-counter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
