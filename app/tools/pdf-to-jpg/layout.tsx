import { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to JPG Converter - Free Online | CalcTools",
  description: "Convert PDF to JPG images online for free. High quality conversion, no upload needed. Works 100% in your browser.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
