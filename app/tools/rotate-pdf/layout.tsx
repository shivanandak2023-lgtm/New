import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rotate PDF - Free Online | CalcTools",
  description: "Rotate individual PDF pages or all pages by 90, 180, or 270 degrees",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
