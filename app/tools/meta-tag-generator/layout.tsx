import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meta Tag Generator - Free Online | CalcTools",
  description: "Generate HTML meta tags for SEO, Open Graph, and Twitter Cards",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
