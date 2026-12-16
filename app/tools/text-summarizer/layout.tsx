import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text Summarizer - Free Online | CalcTools",
  description: "Summarize long text into key sentences instantly",
  alternates: { canonical: "https://icalctools.com/tools/text-summarizer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
