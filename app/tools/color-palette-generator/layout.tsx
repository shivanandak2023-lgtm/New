import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Palette Generator - Free Online | CalcTools",
  description: "Generate harmonious color palettes with complementary, analogous, triadic, and more methods",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/color-palette-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
