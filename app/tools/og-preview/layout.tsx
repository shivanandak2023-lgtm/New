import { Metadata } from "next";

export const metadata: Metadata = {
  title: "OG Preview - Free Online | CalcTools",
  description: "Preview how your page looks when shared on Facebook, Twitter, and LinkedIn",
  alternates: { canonical: "https://icalctools.com/tools/og-preview" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
