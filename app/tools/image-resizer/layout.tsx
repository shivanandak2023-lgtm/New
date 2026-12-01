import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image Resizer - Free Online | CalcTools",
  description: "Resize images to exact dimensions with aspect ratio lock and social media presets",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
