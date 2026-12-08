import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Binary & Hex Converter - Free Online | CalcTools",
  description: "Convert between binary, decimal, hexadecimal, and octal",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/binary-hex-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
