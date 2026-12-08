import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Picker - Free Online | CalcTools",
  description: "Pick colors and get HEX, RGB, and HSL values",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/color-picker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
