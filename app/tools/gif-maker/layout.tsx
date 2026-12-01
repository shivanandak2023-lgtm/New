import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Animation Maker - Free Online | CalcTools",
  description: "Create animations from multiple images and export as WebM video",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
