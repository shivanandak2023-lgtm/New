import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Plagiarism Checker - Free Online | CalcTools",
  description: "Check your text for plagiarism and duplicate content",
  alternates: { canonical: "https://icalctools.com/tools/plagiarism-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
