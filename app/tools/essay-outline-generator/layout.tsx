import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Essay Outline Generator - Free Online | CalcTools",
  description: "Create structured essay outlines with introduction, body, and conclusion",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
