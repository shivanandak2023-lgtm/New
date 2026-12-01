import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notepad - Free Online | CalcTools",
  description: "Online notepad with auto-save, multiple notes, word count, and Markdown preview",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
