import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SVG to PNG - Free Online | CalcTools",
  description: "Convert SVG to high-quality PNG with customizable scale (1x-4x)",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/svg-to-png" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
