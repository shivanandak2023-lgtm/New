import { Metadata } from "next";

export const metadata: Metadata = {
  title: "URL Encoder - Free Online | CalcTools",
  description: "Encode and decode URLs with percent-encoding for special characters",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/url-encoder" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
