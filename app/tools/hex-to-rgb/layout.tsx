import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hex to RGB Converter - Free Online | CalcTools",
  description: "Convert between Hex, RGB, HSL, and CMYK color codes with live preview",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
