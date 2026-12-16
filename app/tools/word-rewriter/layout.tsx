import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word Rewriter - Free Online | CalcTools",
  description: "Rewrite and paraphrase text to make it unique",
  alternates: { canonical: "https://icalctools.com/tools/word-rewriter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
