import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text Diff Checker - Free Online | CalcTools",
  description: "Compare two texts side by side and highlight added, removed, and unchanged lines",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/text-diff-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
