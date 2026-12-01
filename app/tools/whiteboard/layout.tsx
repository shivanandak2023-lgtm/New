import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Whiteboard - Free Online | CalcTools",
  description: "Free online drawing tool with pen, shapes, colors, undo/redo, and PNG export",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
