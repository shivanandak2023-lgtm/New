import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Slug Generator - Free Online | CalcTools",
  description: "Convert text to clean URL slugs with separator options and bulk mode",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
