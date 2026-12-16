import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Translation Helper - Free Online | CalcTools",
  description: "Quick links to Google Translate, DeepL, Bing Translate with common phrases reference",
  alternates: { canonical: "https://icalctools.com/tools/translate-text" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
