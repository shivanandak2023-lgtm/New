import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hex to RGB Converter - Free Online | CalcTools",
  description: "Convert between Hex, RGB, HSL, and CMYK color codes with live preview",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/hex-to-rgb" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
