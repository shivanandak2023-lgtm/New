import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Palette Generator - Free Online | CalcTools",
  description: "Generate harmonious color palettes with complementary, analogous, triadic, and more methods",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
