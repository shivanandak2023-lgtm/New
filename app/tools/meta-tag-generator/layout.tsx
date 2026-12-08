import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meta Tag Generator - Free Online | CalcTools",
  description: "Generate HTML meta tags for SEO, Open Graph, and Twitter Cards",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/meta-tag-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
