import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lorem Ipsum Generator - Free Online | CalcTools",
  description: "Generate placeholder text for your designs",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/lorem-ipsum-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
