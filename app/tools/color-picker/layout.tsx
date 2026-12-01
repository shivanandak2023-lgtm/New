import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Picker - Free Online | CalcTools",
  description: "Pick colors and get HEX, RGB, and HSL values",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
