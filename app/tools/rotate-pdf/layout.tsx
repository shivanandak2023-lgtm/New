import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rotate PDF - Free Online | CalcTools",
  description: "Rotate individual PDF pages or all pages by 90, 180, or 270 degrees",
  alternates: { canonical: "https://icalctools.com/tools/rotate-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
