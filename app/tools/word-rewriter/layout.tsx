import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word Rewriter - Free Online | CalcTools",
  description: "Rewrite and paraphrase text to make it unique",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
