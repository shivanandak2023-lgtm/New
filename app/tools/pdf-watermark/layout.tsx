import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF Watermark - Free Online | CalcTools",
  description: "Add custom text watermarks to every page of your PDF",
  alternates: { canonical: "https://icalctools.com/tools/pdf-watermark" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
