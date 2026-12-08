import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text Summarizer - Free Online | CalcTools",
  description: "Summarize long text into key sentences instantly",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/text-summarizer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
