import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Binary & Hex Converter - Free Online | CalcTools",
  description: "Convert between binary, decimal, hexadecimal, and octal",
  alternates: { canonical: "https://icalctools.com/tools/binary-hex-converter" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
