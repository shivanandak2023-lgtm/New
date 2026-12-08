import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Grammar Checker - Free Online | CalcTools",
  description: "Check text for grammar, spelling, and punctuation errors",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/grammar-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
