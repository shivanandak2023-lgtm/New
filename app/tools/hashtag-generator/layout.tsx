import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hashtag Generator - Free Online | CalcTools",
  description: "Generate trending popular and niche hashtags for social media",
  alternates: { canonical: "https://icalctools.com/tools/hashtag-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
