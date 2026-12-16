import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lorem Ipsum Generator - Free Online | CalcTools",
  description: "Generate placeholder text for your designs",
  alternates: { canonical: "https://icalctools.com/tools/lorem-ipsum-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
