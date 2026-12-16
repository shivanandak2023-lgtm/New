import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Palette Generator - Free Online | CalcTools",
  description: "Generate harmonious color palettes with complementary, analogous, triadic, and more methods",
  alternates: { canonical: "https://icalctools.com/tools/color-palette-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
