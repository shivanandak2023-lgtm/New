import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Screen Resolution Checker - Free Online | CalcTools",
  description: "Auto-detect screen resolution, viewport, pixel ratio, and display info",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/screen-resolution-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
