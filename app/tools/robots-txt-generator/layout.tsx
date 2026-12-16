import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Robots.txt Generator - Free Online | CalcTools",
  description: "Create robots.txt files with custom rules, presets, and AI bot blocking",
  alternates: { canonical: "https://icalctools.com/tools/robots-txt-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
