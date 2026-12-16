import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SVG to PNG - Free Online | CalcTools",
  description: "Convert SVG to high-quality PNG with customizable scale (1x-4x)",
  alternates: { canonical: "https://icalctools.com/tools/svg-to-png" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
