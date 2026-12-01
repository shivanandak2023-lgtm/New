import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lorem Ipsum Generator - Free Online | CalcTools",
  description: "Generate placeholder text for your designs",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
