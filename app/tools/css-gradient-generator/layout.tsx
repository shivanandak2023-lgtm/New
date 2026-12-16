import { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSS Gradient Generator - Free Online | CalcTools",
  description: "Create linear, radial, and conic CSS gradients with live preview and 20 presets",
  alternates: { canonical: "https://icalctools.com/tools/css-gradient-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
