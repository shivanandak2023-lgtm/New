import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Grammar Checker - Free Online | CalcTools",
  description: "Check text for grammar, spelling, and punctuation errors",
  alternates: { canonical: "https://icalctools.com/tools/grammar-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
