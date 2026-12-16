import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fancy Text Generator - Free Online | CalcTools",
  description: "Convert text to 12+ cool Unicode font styles — bold, italic, script, fraktur, and more",
  alternates: { canonical: "https://icalctools.com/tools/fancy-text-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
