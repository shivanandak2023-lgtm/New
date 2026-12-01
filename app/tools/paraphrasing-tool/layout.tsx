import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paraphrasing Tool - Free Online | CalcTools",
  description: "Rewrite and rephrase text with synonym replacement in multiple modes",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
