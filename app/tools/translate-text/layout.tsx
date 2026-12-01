import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Translation Helper - Free Online | CalcTools",
  description: "Quick links to Google Translate, DeepL, Bing Translate with common phrases reference",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
