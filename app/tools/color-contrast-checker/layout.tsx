import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Contrast Checker - Free Online | CalcTools",
  description: "Check color contrast ratio for WCAG 2.1 AA and AAA compliance with live preview",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/color-contrast-checker" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
