import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Grammar Checker - Free Online | CalcTools",
  description: "Check text for grammar, spelling, and punctuation errors",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
