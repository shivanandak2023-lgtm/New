import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Favicon Generator - Free Online | CalcTools",
  description: "Generate favicons in all sizes from any image for web and mobile",
  alternates: { canonical: "https://icalctools.com/tools/favicon-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
