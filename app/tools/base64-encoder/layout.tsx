import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Base64 Encoder/Decoder - Free Online | CalcTools",
  description: "Encode text to Base64 or decode Base64 to text instantly",
  alternates: { canonical: "https://icalctools.com/tools/base64-encoder" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
