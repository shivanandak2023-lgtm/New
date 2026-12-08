import { Metadata } from "next";

export const metadata: Metadata = {
  title: "HTML Encoder - Free Online | CalcTools",
  description: "Encode and decode HTML entities — convert special characters safely",
  alternates: { canonical: "https://new-three-omega-54.vercel.app/tools/html-encoder" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
