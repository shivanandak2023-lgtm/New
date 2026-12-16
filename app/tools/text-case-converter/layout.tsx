import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text Case Converter - Free Online | CalcTools",
  description: "Convert text to UPPERCASE, lowercase, Title Case, and more",
  alternates: { canonical: "https://icalctools.com/tools/text-case-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
