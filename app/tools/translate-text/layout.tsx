import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Translation Helper - Free Online | CalcTools",
  description: "Quick links to Google Translate, DeepL, Bing Translate with common phrases reference",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/translate-text" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
