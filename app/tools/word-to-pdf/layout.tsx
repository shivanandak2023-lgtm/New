import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text to PDF - Free Online | CalcTools",
  description: "Convert text to a formatted PDF document with custom styling",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/word-to-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
