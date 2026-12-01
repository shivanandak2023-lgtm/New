import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text Diff Checker - Free Online | CalcTools",
  description: "Compare two texts side by side and highlight added, removed, and unchanged lines",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
