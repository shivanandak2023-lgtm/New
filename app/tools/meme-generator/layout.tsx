import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meme Generator - Free Online | CalcTools",
  description: "Create memes with custom text, Impact font, and downloadable PNG output",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
